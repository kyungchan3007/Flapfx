// 결과물 비교 (작업 0425 추가) — 의존성만 바뀐 main 대상 PR 은 실제 결과물(사이트 · API Worker 묶음)을 대 보고 e2e 여부를 최종 결정
//   갈림점 상태와 PR 상태로 같은 빌드를 해서 파일 목록 + 해시를 비교 · 같으면 e2e 건너뜀 · 다르거나 실패하거나 비면 전체 (애매하면 돌림)
//   순수 함수(compareBuilds · compareDecision · shouldCompareBuilds)와, 빌드를 돌리는 compareFromGit 로 나뉨
//   CLI: node .agents/scripts/build-compare.mjs → { needed, reason } JSON 한 줄 (빌드 로그는 stderr · e2e-select.mjs 가 부름)
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { isQuiet } from "./lockfile-impact.mjs";
import { ROOT, baseRef, git } from "./lib.mjs";

/**
 * 빌드마다 바뀌는 값 — 비교 전에 경로 · 내용에서 가림 (g 플래그)
 *   Next buildId: 빌드마다 새 21자 무작위 — `_next/static/<id>/` 폴더 이름 · "b":"<id>" (HTML 안 문자열에서는 \"b\":\"<id>\" 역슬래시 형태도)
 *   API Worker 의 README.md: "generated at <ISO 시각>" 한 줄이 빌드 때마다 바뀜
 *   근거: 6단계 실제 빌드 비교(2026-12-02) — 날짜 · 시각 모양만 가리고 숫자 값은 가리지 않는다
 */
export const MASK_PATTERNS = [
  /(_next\/static\/)[A-Za-z0-9_-]{21}(?=\/)/g,
  /"b":"[A-Za-z0-9_-]{21}"/g,
  /"buildId":"[A-Za-z0-9_-]{21}"/g,
  /\\"b\\":\\"[A-Za-z0-9_-]{21}\\"/g,
  /\\"buildId\\":\\"[A-Za-z0-9_-]{21}\\"/g,
  /generated at \d{4}-\d{2}-\d{2}T[\d:.]+Z/g,
];

const MASK = "<빌드값>";
const maskText = (text, patterns) => patterns.reduce((t, re) => t.replace(re, MASK), text);

// RSC(React 서버 컴포넌트 전송 글) 정규화 — .html · .txt 만 (작업 0425 7 · 9단계)
//   줄 앞 번호(20: · 힌트 줄은 번호가 비어 ":HL[...]") · 참조 번호($L20 · "$2a")는 빌드마다 다시 매겨지고 줄 순서도 바뀌므로 지우고 줄을 정렬해 비교
//   값(숫자 · 글자 · 소수 · 모듈 번호 I[71653 · "$12 부터" 같은 글)은 그대로 둠 — 참조는 따옴표로 딱 감싼 "$16진수" 만 (글 속 달러는 RSC 가 "$$" 로 쓰므로 겹치지 않음)
//   줄이 모두 RSC 모양일 때만 — 확실하지 않은 모양은 건드리지 않아 '다름'(e2e)으로 남김
//   근거: 6 · 8단계 실제 빌드 비교(2026-12-02) — .txt 는 번호 없는 :HL 줄이 섞이고, html 은 같은 행 모음이 push 조각 6개 ↔ 3개로 다르게 쪼개짐
const RSC_ROW = /^[0-9a-f]{0,3}:/;
function normalizeRows(text) {
  const lines = text.split("\n").filter((l) => l !== "");
  if (lines.length === 0 || !lines.every((l) => RSC_ROW.test(l))) return null;
  return lines
    .map((l) => l.replace(RSC_ROW, "").replace(/\$L[0-9a-f]+/g, "$L").replace(/"\$[0-9a-f]{1,3}"/g, '"$"'))
    .sort()
    .join("\n");
}
// html: <script>self.__next_f.push([1,"…"])</script> 조각을 모두 걷어 내고(조각 수가 달라도 같게), 이어 붙인 RSC 를 한 번에 정규화
const PUSH_SCRIPT = /<script[^>]*>\s*self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)\s*<\/script>/g;
// html: 연속한 <script src="…" async=""></script> 묶음은 빌드마다 나열 순서가 바뀜(10단계 실측) — 묶음 안에서만 정렬(개수는 그대로 · 순서만 무시)
//   async 가 아닌 script · 다른 속성 · head 와 body 로 나뉜 묶음은 건드리지 않아 위치 · 순서가 바뀌면 '다름'
const ASYNC_RUN = /(?:<script src="[^"]*" async=""><\/script>)+/g;
const sortAsyncRuns = (html) => html.replace(ASYNC_RUN, (run) => (run.match(/<script [^>]*><\/script>/g) ?? []).sort().join(""));
// html head 의 <meta name="next-size-adjust" content="…"/> 한 태그는 빌드마다 head 안 자리가 바뀜(10 · 12단계 실측) — 문서에서 떼어 끝에 표지로 붙임(개수 · content 는 보존)
//   다른 meta · title · link 는 건드리지 않아 그 순서가 바뀌면 '다름'
const SIZE_ADJUST = /<meta name="next-size-adjust" content="([^"]*)"\/>/g;
function pullSizeAdjust(html) {
  const marks = [];
  const rest = html.replace(SIZE_ADJUST, (_, content) => { marks.push(`<!--next-size-adjust:${content}-->`); return ""; });
  return marks.length === 0 ? html : `${rest}\n${marks.join("")}`;
}
function normalizeRsc(rel, original) {
  if (rel.endsWith(".txt")) return normalizeRows(original) ?? original;
  if (!rel.endsWith(".html")) return original;
  const text = pullSizeAdjust(sortAsyncRuns(original));
  const pieces = [];
  let parseFailed = false;
  const rest = text.replace(PUSH_SCRIPT, (_, literal) => {
    try { pieces.push(JSON.parse(literal)); } catch { parseFailed = true; }
    return "";
  });
  if (parseFailed || pieces.length === 0 || rest.includes("__next_f.push([1,")) return text; // 못 알아보는 모양은 그대로(다름 → e2e)
  const rows = normalizeRows(pieces.join(""));
  return rows === null ? text : `${rest}\n<!--rsc-->${rows}`;
}

const normalizeIf = (on, rel, text) => (on ? normalizeRsc(rel, text) : text);

/** 폴더 아래 모든 파일의 상대경로(슬래시) 정렬 목록 — 없는 폴더는 빈 목록 */
function listFiles(dir) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const out = [];
  const walk = (rel) => {
    for (const e of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(r);
      else if (e.isFile()) out.push(r);
    }
  };
  walk("");
  return out.sort();
}

/** 파일 하나의 비교 키 — 글자 파일은 가린 뒤 해시 · 바이너리(NUL 포함)는 바이트 해시 */
function fingerprint(dir, rel, patterns, rsc) {
  const buf = readFileSync(join(dir, rel.split("/").join(sep)));
  const binary = buf.subarray(0, 8000).includes(0);
  const plain = binary || (patterns.length === 0 && !rsc);
  const data = plain ? buf : Buffer.from(normalizeIf(rsc, rel, maskText(buf.toString("utf8"), patterns)));
  return createHash("sha256").update(data).digest("hex");
}

function snapshot(dir, patterns, rsc) {
  const map = new Map();
  for (const rel of listFiles(dir)) {
    let key = maskText(rel, patterns);
    while (map.has(key)) key += "#"; // 가린 뒤 이름이 겹치면 구분
    map.set(key, { rel, hash: fingerprint(dir, rel, patterns, rsc) });
  }
  return map;
}

/**
 * @param {{ baseDir: string, headDir: string, maskPatterns?: RegExp[] }} o
 * @returns {{ same: boolean, changed: string[], added: string[], removed: string[], count: number }}
 */
export function compareBuilds({ baseDir, headDir, maskPatterns = [], normalizeRsc: rsc = false }) {
  const base = snapshot(baseDir, maskPatterns, rsc);
  const head = snapshot(headDir, maskPatterns, rsc);
  const changed = [];
  const added = [];
  const removed = [];
  for (const [key, h] of head) {
    const b = base.get(key);
    if (!b) added.push(h.rel);
    else if (b.hash !== h.hash) changed.push(h.rel);
  }
  for (const [key, b] of base) if (!head.has(key)) removed.push(b.rel);
  return { same: changed.length + added.length + removed.length === 0, changed: changed.sort(), added: added.sort(), removed: removed.sort(), count: head.size };
}

const sample = (list, max = 3) => (list.length > max ? `${list.slice(0, max).join(", ")} 외 ${list.length - max}개` : list.join(", "));

/** @returns {{ needed: boolean, reason: string }} */
export function compareDecision({ baseDir, headDir, baseBuildOk, headBuildOk, maskPatterns = [], normalizeRsc: rsc = false }) {
  if (!baseBuildOk || !headBuildOk) {
    const who = !baseBuildOk && !headBuildOk ? "기준 · PR 둘 다" : !baseBuildOk ? "기준(갈림점)" : "PR";
    return { needed: true, reason: `e2e 전체 — 빌드 실패(${who}) 라 결과물을 비교하지 못함` };
  }
  if (listFiles(baseDir).length === 0 || listFiles(headDir).length === 0) return { needed: true, reason: "e2e 전체 — 빌드 결과 폴더가 비어 있어 비교하지 못함" };
  const r = compareBuilds({ baseDir, headDir, maskPatterns, normalizeRsc: rsc });
  if (r.same) return { needed: false, reason: `e2e 건너뜀 — 결과물 같음(파일 ${r.count}개 비교)` };
  const diffs = [...r.changed, ...r.added.map((f) => `${f}(생김)`), ...r.removed.map((f) => `${f}(없어짐)`)];
  return { needed: true, reason: `e2e 전체 — 결과물이 달라진 파일 ${diffs.length}개 (예: ${sample(diffs)})` };
}

const isDependencyFile = (f) => f === "package-lock.json" || f === "package.json" || f.endsWith("/package.json");

/**
 * 결과물 비교를 할지 — main 대상 · 의존성 판정 필요 · 바뀐 것이 의존성과 e2e 불필요 파일뿐일 때만
 * @param {{ files: string[], decision: { needed: boolean, full?: boolean }, labels?: string[], target: string }} o
 * @returns {{ compare: boolean, reason: string }}
 */
export function shouldCompareBuilds({ files, decision, labels = [], target }) {
  if (target !== "main") return { compare: false, reason: "대상이 main 이 아니라 결과물 비교 안 함" };
  if (labels.includes("full-e2e") || decision.full) return { compare: false, reason: "full-e2e 라벨이라 비교 없이 전체" };
  if (!decision.needed) return { compare: false, reason: "판정이 불필요라 빌드 없이 건너뜀" };
  const source = files.filter((f) => !isDependencyFile(f) && !isQuiet(f));
  if (source.length > 0) return { compare: false, reason: `앱 · 패키지 소스가 섞여 비교 없이 전체(${sample(source, 2)})` };
  if (!files.some(isDependencyFile)) return { compare: false, reason: "의존성 파일이 바뀌지 않아 비교 없이 전체" };
  return { compare: true, reason: "의존성만 바뀌어 결과물을 비교" };
}

// ───────── 빌드 실행 (CI · main 대상 PR) ─────────
const OUTPUTS = [
  { label: "사이트", dir: "apps/web/out" }, // next.config.ts output: "export"
  { label: "API Worker", dir: "apps/api/dist" }, // wrangler deploy --dry-run --outdir dist
];

function run(cmd, args, cwd) {
  console.error(`▶ (${cwd.replace(ROOT, ".")}) ${cmd} ${args.join(" ")}`);
  // 빌드 로그는 stderr 로 — 이 스크립트의 stdout 은 JSON 한 줄만
  return spawnSync(cmd, args, { cwd, stdio: ["ignore", process.stderr.fd, process.stderr.fd] }).status === 0;
}

const defaultInstall = (dir) => run("npm", ["ci"], dir);
const defaultBuild = (dir) => {
  for (const o of OUTPUTS) rmSync(join(dir, o.dir), { recursive: true, force: true });
  return run("npx", ["turbo", "run", "build", "--force", "--filter=./apps/web", "--filter=./apps/api"], dir);
};

/**
 * 갈림점 상태(저장소 안 .tmp 의 git worktree)와 지금 상태를 빌드해 비교 — 어떤 실패도 "전체"로
 * @param {{ install?: (dir: string) => boolean, build?: (dir: string) => boolean }} steps 기본은 npm ci · turbo build (테스트가 바꿔 끼움) · install 은 갈림점에서만
 */
export function compareFromGit(cwd = ROOT, env = process.env, { install = defaultInstall, build = defaultBuild } = {}) {
  const base = baseRef(cwd, env);
  if (!base) return { needed: true, reason: "e2e 전체 — 갈림점을 찾지 못해 결과물을 비교하지 못함" };
  const tmp = join(cwd, ".tmp", "build-compare");
  const baseTree = join(tmp, "base");
  try {
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
    if (!run("git", ["worktree", "add", "--detach", baseTree, base], cwd)) return { needed: true, reason: "e2e 전체 — 갈림점 폴더를 만들지 못함" };
    const baseOk = install(baseTree) && build(baseTree);
    const headOk = build(cwd);
    const results = OUTPUTS.map((o) => ({ ...o, ...compareDecision({ baseDir: join(baseTree, o.dir), headDir: join(cwd, o.dir), baseBuildOk: baseOk, headBuildOk: headOk, maskPatterns: MASK_PATTERNS, normalizeRsc: true }) }));
    const diff = results.find((r) => r.needed);
    if (diff) return { needed: true, reason: `${diff.reason} — ${diff.label}` };
    return { needed: false, reason: `e2e 건너뜀 — 의존성 변경, 사이트 · API 결과물 같음(${results.map((r) => `${r.label} ${r.reason.replace(/^e2e 건너뜀 — 결과물 같음/, "")}`).join(" · ")})` };
  } catch (e) {
    return { needed: true, reason: `e2e 전체 — 결과물 비교 실패(${e.message})` };
  } finally {
    git(["worktree", "remove", "--force", baseTree], cwd);
    git(["worktree", "prune"], cwd);
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(compareFromGit()));
