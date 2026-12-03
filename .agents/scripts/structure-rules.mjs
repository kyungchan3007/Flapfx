// 코드 구조 경로 검사 (작업 0452) — hooks 바로 아래 훅 파일 금지 · 다시 내보내는 index(barrel)는 package.json 에 sideEffects 가 있어야 함 · 규칙 원문: docs/architecture.md "코딩 규칙"
//   쓰는 곳: precommit-scan.mjs(스테이징 파일) · 게이트(저장소 전체: node .agents/scripts/structure-rules.mjs)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** hooks/ 바로 아래의 use-*.ts(x) — hooks/<도메인>/ 으로 나눠야 함 */
export const flatHook = (path) => /(^|\/)hooks\/use-[^/]+\.tsx?$/.test(path);

const REEXPORT = /^\s*export\s+(?:type\s+)?(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s*from\s*["']/m;

/** 다른 파일을 다시 내보내는 index.ts(x) */
export function reexportIndex(path, text) {
  return /(^|\/)index\.tsx?$/.test(path) && REEXPORT.test(text.replace(/\/\*[\s\S]*?\*\//g, ""));
}

/** 가장 가까운 package.json 에 sideEffects 필드가 있는지 (root 기준 경로) */
export function hasSideEffects(path, root = ".") {
  for (let dir = dirname(path); ; dir = dirname(dir)) {
    const file = join(root, dir, "package.json");
    if (existsSync(file)) return "sideEffects" in JSON.parse(readFileSync(file, "utf8"));
    if (dir === "." || dir === "/") return false;
  }
}

/** 다시 내보내는 index 인데 sideEffects 지정이 없음 */
export const barrelWithoutSideEffects = (path, text, root = ".") => reexportIndex(path, text) && !hasSideEffects(path, root);

/** 걸리는 이유 목록 */
export function structureProblems(path, text) {
  const found = [];
  if (flatHook(path)) found.push("hooks 바로 아래에 훅을 두지 않습니다 · hooks/<도메인>/ 으로 옮기세요");
  if (barrelWithoutSideEffects(path, text)) found.push("다시 내보내는 index(barrel)가 있으면 가장 가까운 package.json 에 sideEffects 를 지정하세요(부수 효과 파일이 없으면 false · 있으면 목록)");
  return found;
}

function main() {
  const files = execFileSync("git", ["ls-files", "-z", "--", "apps", "packages"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter((f) => /\.tsx?$/.test(f));
  const problems = [];
  for (const path of files) {
    let text;
    try { text = readFileSync(path, "utf8"); } catch { continue; } // 지운 파일
    for (const why of structureProblems(path, text)) problems.push(`${path}: ${why}`);
  }
  if (problems.length === 0) return;
  console.error(problems.join("\n"));
  process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
