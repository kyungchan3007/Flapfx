// 색 값 검사 (작업 0452) — 화면 코드의 hex · rgb(a) · hsl(a) 직접 값 · 색은 packages/ui/src/tokens.css 의 토큰으로
//   예외: .agents/raw-color-allow.json [{ file, selector?, reason }] — selector 가 있으면 그 선택자 블록 안만 (보호 파일)
//   쓰는 곳: precommit-scan.mjs(바뀐 파일) · apps/web/src/checks/no-raw-color.test.ts(전체) · node .agents/scripts/raw-color.mjs(전체)
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TARGET = /^(?:apps\/(?:web|admin)\/src|packages\/ui\/src|storybook)\/.+\.(?:tsx?|css)$/;
const SKIP = /\.test\.tsx?$|^packages\/ui\/src\/tokens\.css$|(?:^|\/)(?:node_modules|storybook-static)\//;

const HEX = /(?<![\w&/])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})(?![\w-])/gi;
const FUNC = /\b(?:rgba?|hsla?)\(\s*[\d.+-][^)]*\)?/gi;

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
export const loadAllow = () => readJson("../raw-color-allow.json");

/** 보관 부품(쓰는 곳 없음)은 검사에서 뺌 — 목록은 packages/config/kept-parts.json */
function isKept(path) {
  let kept;
  try { kept = readJson("../../packages/config/kept-parts.json"); } catch { return false; } // 목록이 없으면 모두 검사
  return kept.files.includes(path) || kept.dirs.some((d) => path.startsWith(d));
}

export const isColorTarget = (path) => TARGET.test(path) && !SKIP.test(path);

/** 주석을 지우되 줄 번호는 그대로 */
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/.*$/gm, "$1");

/** ts · tsx 의 숫자만 3 · 4자리(같은 숫자 반복 아님)는 PR · 이슈 번호 (#214) */
const issueNumber = (path, value) => /\.tsx?$/.test(path) && /^#\d{3,4}$/.test(value) && new Set(value.slice(1)).size > 1;

/** 색이 아닌 # — 조각 링크 · svg 참조 · id 선택자 */
const notColor = (code, at, value) => /(?:href=\s*\{?\s*["'`]|url\(\s*["']?)$/i.test(code.slice(Math.max(0, at - 12), at)) || /^\s*\{/.test(code.slice(at + value.length, at + value.length + 8));

/** CSS 에서 그 위치를 감싼 블록의 선택자들 */
function enclosing(code, at) {
  const stack = [];
  let from = 0;
  for (let i = 0; i < at; i++) {
    const c = code[i];
    if (c === "{") { stack.push(code.slice(from, i)); from = i + 1; }
    else if (c === "}") { stack.pop(); from = i + 1; }
    else if (c === ";") from = i + 1;
  }
  return stack;
}

const hasSelector = (prelude, selector) => {
  const i = prelude.indexOf(selector);
  return i >= 0 && !/[\w-]/.test(prelude[i + selector.length] ?? "");
};

/** 걸린 직접 색 값 → [{ path, line, value }] */
export function findRawColors(text, path, allow = loadAllow()) {
  if (!isColorTarget(path) || isKept(path)) return [];
  const entries = allow.filter((e) => e.file === path);
  if (entries.some((e) => !e.selector)) return [];
  const code = stripComments(text);
  const found = [];
  for (const re of [HEX, FUNC]) {
    for (const m of code.matchAll(re)) {
      if (re === HEX && (notColor(code, m.index, m[0]) || issueNumber(path, m[0]))) continue;
      if (entries.length && enclosing(code, m.index).some((p) => entries.some((e) => hasSelector(p, e.selector)))) continue;
      found.push({ path, line: code.slice(0, m.index).split("\n").length, value: m[0] });
    }
  }
  return found.sort((a, b) => a.line - b.line);
}

function main() {
  const files = execFileSync("git", ["ls-files", "-z", "--", "apps/web/src", "apps/admin/src", "packages/ui/src", "storybook"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter(isColorTarget);
  const found = [];
  for (const path of files) {
    let text;
    try { text = readFileSync(path, "utf8"); } catch { continue; }
    found.push(...findRawColors(text, path));
  }
  for (const f of found) console.log(`${f.path}:${f.line}: ${f.value}`);
  if (found.length) process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
