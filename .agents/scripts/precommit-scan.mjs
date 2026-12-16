// 커밋 전 검사 (작업 0451) — 스테이징한 내용에서 비밀값 모양 · 내 PC 경로를 찾고, 올리면 안 되는 파일을 막음
//   테스트용 가짜 값은 그 줄에 precommit-allow 표시 주석을 단다
//   묶는 package.json 없이 스테이징한 package-lock.json 은 막음 (npm install 이 저절로 바꾼 것 · 작업 0515) · 의도한 것이면 ALLOW_LOCKFILE=1
//   경로에서 me(예시 자리) · runner(CI 기계)는 내 PC 가 아니라 통과
//   찾은 값은 출력하지 않는다(파일 · 줄 · 종류만)
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASELINE, compareBaseline, countProblems, repeatedClasses, report, styleProblems, trackedTargets } from "./code-style-rules.mjs";
import { findRawColors } from "./raw-color.mjs";
import { barrelWarnings, structureProblems } from "./structure-rules.mjs";

export const ALLOW_MARK = "precommit-allow";

const RULES = [
  ["GitHub 토큰", /\bghp_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}/],
  ["Anthropic 키", /\bsk-ant-[A-Za-z0-9_-]{10,}/],
  ["API 비밀키(sk-)", /\bsk-(?!ant-)(?:proj-)?[A-Za-z0-9_-]{32,}/],
  ["AWS 접근 키", /\bAKIA[0-9A-Z]{16}\b/],
  ["Google API 키", /\bAIza[0-9A-Za-z_-]{30,}/],
  ["텔레그램 봇 토큰", /(?<!\d)\d{6,}:AA[A-Za-z0-9_-]{30,}/],
  ["개인 키", /BEGIN (?:[A-Z]+ )*PRIVATE KEY/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/],
  // 경로는 앞이 줄 처음 · 공백 · 따옴표 · 백틱 · 괄호 · = 일 때만 — 상대 경로 features/home/x 는 걸리지 않음
  ["내 PC 경로", /(?<=^|[\s"'`(=])(?:file:\/\/)?\/(?:Users|home)\/(?!(?:me|runner)\/)[A-Za-z0-9._-]+\//],
  ["내 PC 경로", /(?<![A-Za-z])[A-Za-z]:\\{1,2}Users\\{1,2}(?!(?:me|runner)\b)[A-Za-z0-9._-]+/],
];

/** 글에서 걸리는 줄 → [{ path, line, kind }] */
export function scan(text, path) {
  const found = [];
  text.split("\n").forEach((line, i) => {
    if (line.includes(ALLOW_MARK)) return;
    for (const [kind, re] of RULES) if (re.test(line)) found.push({ path, line: i + 1, kind });
  });
  return found;
}

/** 내용과 상관없이 올리면 안 되는 파일 */
export function blockedFile(path) {
  const name = basename(path);
  if (name === ".env.example" || name === ".dev.vars.example") return false;
  return name === ".env" || name.startsWith(".env.") || name === ".dev.vars" || name.endsWith(".pem");
}

// 루트 잠금 파일은 워크스페이스 전체를 묶음 — 루트 · apps/* · packages/* 의 package.json
const ROOT_MANIFEST = /^(?:(?:apps|packages)\/[^/]+\/)?package\.json$/;

/** 묶는 package.json 이 하나도 없이 스테이징한 잠금 파일 경로 */
export function lockfileOnly(stagedPaths) {
  const covered = (lock) => stagedPaths.some((p) => (lock === "package-lock.json" ? ROOT_MANIFEST.test(p) : p === join(dirname(lock), "package.json")));
  return stagedPaths.filter((p) => basename(p) === "package-lock.json" && !covered(p));
}

const lockfileHelp = (paths) =>
  [
    `[커밋 전 검사] package.json 없이 잠금 파일이 섞여 커밋을 막았습니다:`,
    ...paths.map((p) => `  ${p}`),
    "되돌리기:",
    `  git restore --staged ${paths.join(" ")}`,
    `  git checkout -- ${paths.join(" ")}`,
    "잠금 파일만 갱신하려던 커밋이면(npm audit fix 등): ALLOW_LOCKFILE=1 git commit …",
  ].join("\n");

const git = (args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/** 스테이징한 내용의 코드 모양 (작업 0588) — 기준 목록보다 늘면 막음 */
function codeStyle(staged) {
  const problems = staged.flatMap((f) => styleProblems(f.path, f.text));
  let baseline = {};
  try {
    baseline = JSON.parse(git(["show", `:${BASELINE}`]));
  } catch {
    // 기준 목록이 없으면 0 으로 견줌
  }
  return report(problems, compareBaseline(countProblems(problems), baseline, staged.map((f) => f.path)));
}

/** 스테이징한 tsx 가 낀 반복 className — 막지 않는 알림 */
function repeatWarnings(staged) {
  const changed = new Set(staged.map((f) => f.path).filter((p) => p.endsWith(".tsx")));
  if (changed.size === 0) return [];
  const others = trackedTargets().filter((p) => p.endsWith(".tsx") && !changed.has(p));
  const files = [...staged, ...others.map((path) => ({ path, text: readFileSync(path, "utf8") }))];
  return repeatedClasses(files)
    .filter((r) => r.paths.some((p) => changed.has(p)))
    .map((r) => `같은 className 이 ${r.paths.length}개 파일에 있습니다: "${r.className}"`);
}

function main() {
  const files = git(["diff", "--cached", "--name-only", "-z", "--diff-filter=ACMR"]).split("\0").filter(Boolean);
  const problems = [];
  const staged = [];
  for (const path of files) {
    if (blockedFile(path)) { problems.push(`${path}: 올리면 안 되는 파일`); continue; }
    const text = git(["show", `:${path}`]);
    if (text.includes("\0")) continue; // 그림 · 글꼴 같은 이진 파일
    staged.push({ path, text });
    for (const f of scan(text, path)) problems.push(`${f.path}:${f.line}: ${f.kind}`);
    for (const why of structureProblems(path, text)) problems.push(`${path}: ${why}`);
    for (const note of barrelWarnings(path, text)) console.warn(`(경고) ${path}: ${note}`);
    for (const f of findRawColors(text, path)) problems.push(`${f.path}:${f.line}: 색 값 ${f.value} — packages/ui/src/tokens.css 의 토큰을 쓰세요`);
  }
  const style = codeStyle(staged);
  problems.push(...style.blocked);
  for (const note of [...style.notes, ...repeatWarnings(staged)]) console.warn(`(경고) ${note}`);
  const locks = process.env.ALLOW_LOCKFILE === "1" ? [] : lockfileOnly(files);
  if (locks.length > 0) {
    console.error(lockfileHelp(locks));
    process.exitCode = 1;
  }
  if (problems.length === 0) return;
  console.error(`[커밋 전 검사] 커밋을 막았습니다:\n  ${problems.join("\n  ")}\n테스트용 가짜 값이면 그 줄에 "${ALLOW_MARK}: 이유" 주석을 답니다.`);
  process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
