// 코드 구조 경로 검사 (작업 0452) — hooks 바로 아래 훅 파일 금지 · barrel(다시 내보내는 index) 기준(#570): 앱 안 금지 · 패키지 루트 export * 금지 · 묶음 index 는 조건부 · 규칙 원문: docs/architecture.md "코딩 규칙"
//   쓰는 곳: precommit-scan.mjs(스테이징 파일) · 게이트(저장소 전체: node .agents/scripts/structure-rules.mjs)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** hooks/ 바로 아래의 use-*.ts(x) — hooks/<도메인>/ 으로 나눠야 함 */
export const flatHook = (path) => /(^|\/)hooks\/use-[^/]+\.tsx?$/.test(path);

/** barrel 을 둘 수밖에 없는 앱 진입점 */
export const ENTRY = /^apps\/(?:[^/]+\/worker|api\/src)\/index\.ts$/;
/** 패키지 맨 위 index */
const PACKAGE_ROOT_INDEX = /^packages\/[^/]+\/(?:src\/)?index\.tsx?$/;

const REEXPORT = /^[ \t]*export\s+(?:type\s+)?(\*(?:\s+as\s+\w+)?|\{[^}]*\})\s*from\s*(["'])([^"']+)\2[ \t]*;?/gm;

const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const reexports = (text) => [...withoutComments(text).matchAll(REEXPORT)].map((m) => ({ star: m[1].startsWith("*"), from: m[3] }));

/** 다른 파일을 다시 내보내는 index.ts(x) */
export const reexportIndex = (path, text) => /(^|\/)index\.tsx?$/.test(path) && reexports(text).length > 0;

/** 가장 가까운 package.json (root 기준 경로) */
function nearestPackage(path, root) {
  for (let dir = dirname(path); ; dir = dirname(dir)) {
    const file = join(root, dir, "package.json");
    if (existsSync(file)) return { dir, json: JSON.parse(readFileSync(file, "utf8")) };
    if (dir === "." || dir === "/") return null;
  }
}

export const hasSideEffects = (path, root = ".") => "sideEffects" in (nearestPackage(path, root)?.json ?? {});

const isIndex = (path, spec, root) => spec.startsWith(".") && (/(^|\/)index(\.[jt]sx?)?$|^\.{1,2}\/?$/.test(spec) || ["index.ts", "index.tsx"].some((f) => existsSync(join(root, dirname(path), spec, f))));

/** barrel 이 어기는 것 → 이유 목록 */
export function barrelProblems(path, text, root = ".") {
  if (!reexportIndex(path, text) || ENTRY.test(path)) return [];
  if (path.startsWith("apps/")) return ["앱 안에는 barrel(다시 내보내는 index)을 두지 않습니다 · 파일 경로로 바로 가져오세요"];
  const list = reexports(text);
  const found = [];
  if (list.some((r) => r.star)) found.push(PACKAGE_ROOT_INDEX.test(path) ? "패키지 루트 index 에서 export * 를 쓰지 않습니다 · 이름을 적거나 package.json exports 를 쓰세요" : "묶음 index 는 export * 대신 이름을 적어 다시 내보냅니다");
  const rest = withoutComments(text).replace(REEXPORT, "").replace(/^\s*["']use \w+["'];?/gm, "").trim();
  if (rest) found.push("barrel index 에는 직접 쓴 코드를 두지 않습니다");
  if (!hasSideEffects(path, root)) found.push("barrel 이 있는 패키지의 package.json 에 sideEffects 를 지정하세요(불러올 때 실행되는 파일 목록 · 없으면 false)");
  if (list.some((r) => isIndex(path, r.from, root))) found.push("index 가 다른 index 를 다시 내보내지 않습니다");
  return found;
}

// sideEffects 의 경로와 가져오기 경로를 확장자 없이 견줌
const globRegExp = (glob) => new RegExp(`(^|/)${glob.replace(/^\.\//, "").replace(/\.[jt]sx?$/, "").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*\/|\*\*|\*/g, (m) => (m === "*" ? "[^/]*" : m === "**" ? ".*" : "(?:.*/)?"))}(\\.[jt]sx?)?$`);

/** 막지 않는 알림 — 묶음이 부수 효과 모듈(sideEffects 목록 · 3D · 차트)을 다시 내보냄 */
export function barrelWarnings(path, text, root = ".") {
  if (!reexportIndex(path, text) || ENTRY.test(path)) return [];
  const pkg = nearestPackage(path, root);
  const patterns = Array.isArray(pkg?.json.sideEffects) ? pkg.json.sideEffects.map(globRegExp) : [];
  return reexports(text)
    .map((r) => r.from)
    .filter((from) => {
      const target = (from.startsWith(".") ? join(dirname(path), from) : from).replace(/\.[jt]sx?$/, "");
      return /(^|[/@-])(three|chart)/i.test(target) || patterns.some((re) => re.test(target));
    })
    .map((from) => `묶음 index 가 무겁거나 부수 효과가 있는 모듈을 다시 내보냅니다: ${from}`);
}

/** 걸리는 이유 목록 */
export function structureProblems(path, text) {
  const found = [];
  if (flatHook(path)) found.push("hooks 바로 아래에 훅을 두지 않습니다 · hooks/<도메인>/ 으로 옮기세요");
  found.push(...barrelProblems(path, text));
  return found;
}

function main() {
  const files = execFileSync("git", ["ls-files", "-z", "--", "apps", "packages"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter((f) => /\.tsx?$/.test(f));
  const problems = [];
  for (const path of files) {
    let text;
    try { text = readFileSync(path, "utf8"); } catch { continue; } // 지운 파일
    for (const why of structureProblems(path, text)) problems.push(`${path}: ${why}`);
    for (const note of barrelWarnings(path, text)) console.warn(`(경고) ${path}: ${note}`);
  }
  if (problems.length === 0) return;
  console.error(problems.join("\n"));
  process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
