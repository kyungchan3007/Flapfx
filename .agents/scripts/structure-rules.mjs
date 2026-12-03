// 코드 구조 경로 검사 (작업 0452) — hooks 바로 아래 훅 파일 · 다시 내보내기만 하는 index(barrel) 금지 · 규칙 원문: docs/architecture.md "코딩 규칙"
//   쓰는 곳: precommit-scan.mjs(스테이징 파일) · 게이트(저장소 전체: node .agents/scripts/structure-rules.mjs)
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** 다시 내보내기만 해도 되는 앱 진입점 */
export const BARREL_ALLOW = ["apps/web/worker/index.ts", "apps/admin/worker/index.ts", "apps/api/src/index.ts"];

/** hooks/ 바로 아래의 use-*.ts(x) — hooks/<도메인>/ 으로 나눠야 함 */
export const flatHook = (path) => /(^|\/)hooks\/use-[^/]+\.tsx?$/.test(path);

const REEXPORT = /export\s+(?:type\s+)?(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s*from\s*(["'])[^"']+\1\s*;?/g;

/** 다시 내보내기만 하는 index.ts(x) */
export function barrelOnly(path, text) {
  if (!/(^|\/)index\.tsx?$/.test(path) || BARREL_ALLOW.includes(path)) return false;
  const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/^\s*["']use \w+["'];?/gm, "");
  const rest = code.replace(REEXPORT, "");
  return rest !== code && rest.trim() === "";
}

/** 걸리는 이유 목록 */
export function structureProblems(path, text) {
  const found = [];
  if (flatHook(path)) found.push("hooks 바로 아래에 훅을 두지 않습니다 · hooks/<도메인>/ 으로 옮기세요");
  if (barrelOnly(path, text)) found.push("다시 내보내기만 하는 index(barrel)를 두지 않습니다 · package.json exports 를 쓰세요");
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
