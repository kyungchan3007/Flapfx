// 코드 모양 검사 (작업 0588 · #816) — 300자 넘는 줄 · 삼항 안 삼항 · className 안 조건 · CSS 직접 폭 · prefers-reduced-motion 위치 · 반복 className 경고
//   지금 있는 위반은 .agents/code-style-baseline.json(파일 → 규칙별 개수)에 두고 늘어날 때만 막음 · 규칙 원문: docs/architecture.md "코딩 규칙"
//   쓰는 곳: precommit-scan.mjs(스테이징 파일) · 게이트(저장소 전체: node .agents/scripts/code-style-rules.mjs) · dup-report.yml(--repeats)
//   --baseline: 지금 위반을 기준 목록 모양으로 출력 · --repeats [--changed <목록 파일>]: 반복 className 댓글 글
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// typescript 는 읽을 ts · tsx 가 있을 때만 불러옴 — 게이트 모래판(node_modules 없음)에서도 스크립트가 돎
let ts;
const loadTs = () => (ts ??= createRequire(import.meta.url)("typescript"));

export const LINE_LIMIT = 300;
export const BASELINE = ".agents/code-style-baseline.json";

export const RULE_NAMES = {
  line: `한 줄 ${LINE_LIMIT}자 넘음`,
  "nested-ternary": "삼항 안 삼항",
  "class-condition": "className 안 조건(삼항 · &&)",
  "media-width": "CSS 에 화면 폭 값 직접 쓰기 (@variant 이름 붙은 기준)",
  "reduced-motion": "prefers-reduced-motion 은 토큰 층에서만",
};

const MOTION_PLACES = new Set(["packages/ui/src/tokens.css", "packages/ui/src/lib/motion/reduced-motion.ts"]);
const SKIP = /(^|\/)(node_modules|fixtures|_fixtures|__fixtures__)\/|^apps\/web\/src\/app\/pretendard\.css$/;
const TEST_FILE = /\.(test|spec)\.tsx?$|(^|\/)e2e\//;

export const isTarget = (path) => /^(apps|packages|storybook)\//.test(path) && /\.(tsx?|css)$/.test(path) && !SKIP.test(path);

// 주석을 지우되 줄 번호는 그대로
const blank = (m) => m.replace(/[^\n]/g, " ");
const withoutComments = (text, css) => {
  const noBlock = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  return css ? noBlock : noBlock.replace(/(^|[\s;{}(),])\/\/.*$/gm, (m, lead) => lead + blank(m.slice(lead.length)));
};

const lineOf = (text, index) => text.slice(0, index).split("\n").length;

const parse = (path, text) => loadTs() && ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

// 안쪽 삼항에서 위로 올라갈 때 여기서 멈춤 — 태그 · 함수 · 객체 · 배열 안의 삼항은 "삼항 안 삼항" 이 아님
const isBoundary = (n) => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n) || ts.isFunctionLike(n) || ts.isObjectLiteralExpression(n) || ts.isArrayLiteralExpression(n);

const insideTernary = (node) => {
  for (let n = node.parent; n && !isBoundary(n); n = n.parent) if (ts.isConditionalExpression(n)) return true;
  return false;
};

const isCondition = (n) => ts.isConditionalExpression(n) || (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken);

const isClassName = (n) => ts.isJsxAttribute(n) && n.name.getText() === "className" && n.initializer;

function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

function sourceProblems(path, text, add) {
  const source = parse(path, text);
  const at = (node) => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  walk(source, (node) => {
    if (ts.isConditionalExpression(node) && insideTernary(node)) add(at(node), "nested-ternary");
    if (isClassName(node)) walk(node.initializer, (inner) => isCondition(inner) && add(at(inner), "class-condition"));
  });
}

// @media 조건 부분에 폭(width · min-width · max-width)과 길이 값이 함께 있음 — (min-width: 640px) · (width < 40rem) · (640px <= width)
const MEDIA_PRELUDE = /@media[^{;]*/g;
const widthQuery = (prelude) => /\bwidth\b/.test(prelude) && /\d(?:px|rem|em)\b/.test(prelude);

/** 파일 하나에서 걸리는 곳 → [{ path, line, rule }] */
export function styleProblems(path, text) {
  if (!isTarget(path)) return [];
  const found = [];
  const add = (line, rule) => found.push({ path, line, rule });
  text.split("\n").forEach((line, i) => [...line].length > LINE_LIMIT && add(i + 1, "line"));
  if (TEST_FILE.test(path)) return found;
  const css = path.endsWith(".css");
  const code = withoutComments(text, css);
  if (css) {
    for (const m of code.matchAll(MEDIA_PRELUDE)) if (widthQuery(m[0])) add(lineOf(code, m.index), "media-width");
  }
  else sourceProblems(path, text, add);
  if (!MOTION_PLACES.has(path)) for (const m of code.matchAll(/prefers-reduced-motion/g)) add(lineOf(code, m.index), "reduced-motion");
  return found;
}

export function countProblems(problems) {
  const counts = {};
  for (const { path, rule } of problems) {
    counts[path] ??= {};
    counts[path][rule] = (counts[path][rule] ?? 0) + 1;
  }
  return counts;
}

/** 검사한 파일(paths)의 개수를 기준과 견줌 — over 는 막음 · under 는 기준을 줄이라는 안내 */
export function compareBaseline(counts, baseline, paths) {
  const over = [];
  const under = [];
  for (const path of paths) {
    for (const rule of Object.keys(RULE_NAMES)) {
      const count = counts[path]?.[rule] ?? 0;
      const base = baseline[path]?.[rule] ?? 0;
      if (count > base) over.push({ path, rule, count, base });
      if (count < base) under.push({ path, rule, count, base });
    }
  }
  return { over, under };
}

/** 막힌 것 · 줄어든 것의 안내 글 */
export function report(problems, { over, under }) {
  const blocked = over.flatMap(({ path, rule, count, base }) => [
    `${path}: ${RULE_NAMES[rule]} ${count}곳 (기준 ${base})`,
    ...problems.filter((p) => p.path === path && p.rule === rule).map((p) => `  ${path}:${p.line}: ${RULE_NAMES[rule]} [${rule}]`),
  ]);
  const notes = under.map(({ path, rule, count, base }) => `${path}: ${RULE_NAMES[rule]} ${base} → ${count} · ${BASELINE} 의 기준을 ${count}(으)로 줄이세요`);
  return { blocked, notes };
}

/** 같은 className 값이 서로 다른 파일 3곳 이상 — 클래스 하나짜리는 묶음이 아니라 뺌 */
export function repeatedClasses(files) {
  const seen = new Map();
  for (const { path, text } of files) {
    if (!path.endsWith(".tsx") || SKIP.test(path) || TEST_FILE.test(path)) continue;
    walk(parse(path, text), (node) => {
      if (!isClassName(node)) return;
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      if (!value || !(ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value))) return;
      const className = value.text.trim().split(/\s+/).join(" ");
      if (!className.includes(" ")) return;
      if (!seen.has(className)) seen.set(className, new Set());
      seen.get(className).add(path);
    });
  }
  return [...seen]
    .filter(([, paths]) => paths.size >= 3)
    .map(([className, paths]) => ({ className, paths: [...paths].sort() }))
    .sort((a, b) => b.paths.length - a.paths.length || a.className.localeCompare(b.className));
}

const REPEAT_TOP = 15;

/** PR 댓글에 덧붙이는 글 — changed 가 있으면 그 파일이 낀 것만 · 없으면 빈 글 */
export function repeatsComment(repeats, changed = []) {
  const set = new Set(changed);
  const picked = set.size > 0 ? repeats.filter((r) => r.paths.some((p) => set.has(p))) : repeats;
  if (picked.length === 0) return "";
  const lines = picked.slice(0, REPEAT_TOP).map((r) => `- \`${r.className}\` : ${r.paths.length}곳 (${r.paths.join(" · ")})`);
  return ["", `### 반복 className 경고: ${picked.length}건 (막지 않음)`, "- 판단 순서: docs/architecture.md \"CSS 세 층\"", ...lines, ""].join("\n");
}

export const trackedTargets = () => execFileSync("git", ["ls-files", "-z", "--", "apps", "packages", "storybook"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter((f) => f && isTarget(f) && existsSync(f));

function main(argv) {
  const files = trackedTargets().map((path) => ({ path, text: readFileSync(path, "utf8") }));
  if (argv.includes("--repeats")) {
    const list = argv[argv.indexOf("--changed") + 1];
    const changed = argv.includes("--changed") && existsSync(list) ? readFileSync(list, "utf8").split("\n").filter(Boolean) : [];
    process.stdout.write(repeatsComment(repeatedClasses(files), changed));
    return;
  }
  const problems = files.flatMap((f) => styleProblems(f.path, f.text));
  const counts = countProblems(problems);
  if (argv.includes("--baseline")) {
    const sorted = Object.fromEntries(Object.keys(counts).sort().map((p) => [p, counts[p]]));
    process.stdout.write(`${JSON.stringify(sorted, null, 2)}\n`);
    return;
  }
  const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
  // 지운 · 옮긴 파일의 기준도 "줄이세요" 안내에 나오게 기준의 파일까지 견줌
  const paths = [...new Set([...files.map((f) => f.path), ...Object.keys(baseline)])];
  const { blocked, notes } = report(problems, compareBaseline(counts, baseline, paths));
  for (const note of notes) console.warn(`(안내) ${note}`);
  if (blocked.length === 0) return;
  console.error(blocked.join("\n"));
  process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
