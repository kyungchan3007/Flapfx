// 작업 0588 (#816) 코드 모양 검사 — node --test .agents/scripts/code-style-rules.test.mjs
// 약속(code-style-rules.mjs): isTarget(경로) · styleProblems(경로, 글) → [{path,line,rule}] · countProblems → {경로:{규칙:개수}}
//   compareBaseline(개수, 기준, 검사한 경로) → {over, under} · repeatedClasses([{path,text}]) → [{className,paths}] · LINE_LIMIT
import assert from "node:assert/strict";
import { test } from "node:test";
import { LINE_LIMIT, compareBaseline, countProblems, isTarget, repeatedClasses, styleProblems } from "./code-style-rules.mjs";

const rules = (path, text) => styleProblems(path, text).map((p) => p.rule);
const TSX = "apps/web/src/x/a.tsx";
const TS = "apps/web/src/x/a.ts";
const CSS = "apps/web/src/x/a.css";

test("검사 대상: ts · tsx · css · 생성 글꼴 CSS 와 fixtures 는 제외", () => {
  for (const p of [TSX, TS, CSS, "apps/web/src/x/a.test.ts", "packages/ui/src/tokens.css"]) assert.ok(isTarget(p), p);
  for (const p of ["docs/a.md", "a.json", ".agents/scripts/a.mjs", "apps/web/src/app/pretendard.css", "apps/web/fixtures/a.ts", "apps/web/src/x/fixtures/b.tsx"]) assert.ok(!isTarget(p), p);
});

test("줄 길이: 300자는 통과 · 301자부터 걸림 · 줄 번호는 1부터", () => {
  assert.equal(LINE_LIMIT, 300);
  for (const path of [TS, TSX, CSS, "apps/web/src/x/a.test.ts"]) {
    const fit = `/*${"a".repeat(296)}*/`;
    assert.deepEqual(rules(path, fit), [], path);
    assert.deepEqual(styleProblems(path, `\n/*${"a".repeat(297)}*/\n`), [{ path, line: 2, rule: "line" }], path);
  }
});

test("삼항 안 삼항은 걸림 (여러 줄 · 괄호 포함)", () => {
  for (const code of [
    "export const v = (a: number) => (a > 1 ? 'x' : a > 0 ? 'y' : 'z');",
    "export const v = (a: number) => (a > 1 ? (a > 2 ? 'x' : 'y') : 'z');",
    "export const v = (a: number) =>\n  a > 1\n    ? 'x'\n    : a > 0\n      ? 'y'\n      : 'z';",
  ]) assert.deepEqual(rules(TS, code), ["nested-ternary"], code);
});

test("삼항 하나 · 나란한 삼항 · 글과 주석 속 물음표는 통과", () => {
  const code = [
    "export const v = (a: boolean, b?: { c?: number }) => [a ? 1 : 2, b?.c ?? (a ? 3 : 4)];",
    'export const s = "a ? b : c ? d : e";',
    "// a ? b : c ? d : e",
  ].join("\n");
  assert.deepEqual(rules(TS, code), []);
});

test("className 안 삼항 · && 는 걸림", () => {
  for (const jsx of [
    '<i className={on ? "a" : "b"} />',
    '<i className={on && "a"} />',
    "<i className={`x ${on ? 'a' : ''}`} />",
    "<i className={`x ${on && 'a'}`} />",
    '<i\n  className={cx(\n    "x",\n    on && "a",\n  )}\n/>',
  ]) assert.deepEqual(rules(TSX, `export const A = ({ on }: { on: boolean }) => ${jsx};`), ["class-condition"], jsx);
});

test("표에서 고르기 · 받은 className 붙이기 · data 변형 · className 밖 조건은 통과", () => {
  for (const jsx of [
    "<i className={`x ${DOT[tone]}`} />",
    "<i className={`x ${className}`} />",
    "<i className={DOT[tone]} />",
    '<i data-on={on ? "" : undefined} className="x data-[on]:y" />',
    "<i style={{ opacity: on ? 1 : 0 }}>{on && 'a'}</i>",
  ]) assert.deepEqual(rules(TSX, `export const A = () => ${jsx};`), [], jsx);
});

test("CSS @media 의 직접 폭은 걸림", () => {
  for (const q of ["(min-width: 700px)", "(max-width: 40rem)", "screen and (min-width: 48em)", "(width >= 700px)", "(400px <= width <= 700px)"]) {
    assert.deepEqual(rules(CSS, `.a { color: inherit; }\n@media ${q} {\n  .a { display: none; }\n}\n`), ["media-width"], q);
  }
});

test("이름 붙은 기준 · 폭이 아닌 @media · 폭 속성 · 주석은 통과", () => {
  const css = [
    "@variant md { .a { display: none; } }",
    "@media (hover: hover) { .a { opacity: 1; } }",
    "@media print { .a { display: none; } }",
    "@container (min-width: 400px) { .a { display: flex; } }",
    ".a { max-width: 700px; }",
    "/* @media (min-width: 700px) 는 쓰지 않음 */",
  ].join("\n");
  assert.deepEqual(rules(CSS, css), []);
});

test("움직임 줄이기는 tokens.css · reduced-motion.ts 에서만", () => {
  const css = "@media (prefers-reduced-motion: reduce) { .a { animation: none; } }\n";
  const ts = 'export const q = window.matchMedia("(prefers-reduced-motion: reduce)");\n';
  assert.deepEqual(rules(CSS, css), ["reduced-motion"]);
  assert.deepEqual(rules(TS, ts), ["reduced-motion"]);
  assert.deepEqual(rules("packages/ui/src/tokens.css", css), []);
  assert.deepEqual(rules("packages/ui/src/lib/motion/reduced-motion.ts", ts), []);
  assert.deepEqual(rules(CSS, "/* prefers-reduced-motion 은 토큰 층에서 */\n"), []);
  assert.deepEqual(rules(TS, "// prefers-reduced-motion 은 reduced-motion.ts 에서\nexport {};\n"), []);
});

test("테스트 파일은 줄 길이만 검사", () => {
  const code = `export const v = (a: number) => (a > 1 ? 1 : a > 0 ? 2 : 3);\nexport const q = "(prefers-reduced-motion: reduce)";\n`;
  assert.deepEqual(rules("apps/web/src/x/a.test.ts", code), []);
  assert.deepEqual(rules("apps/web/src/x/a.test.tsx", 'export const A = () => <i className={on ? "a" : "b"} />;\n'), []);
});

test("개수 세기: 파일 · 규칙별", () => {
  const p = (path, rule, line) => ({ path, rule, line });
  assert.deepEqual(countProblems([p("a.ts", "line", 1), p("a.ts", "line", 2), p("a.ts", "nested-ternary", 2), p("b.css", "media-width", 1)]), {
    "a.ts": { line: 2, "nested-ternary": 1 },
    "b.css": { "media-width": 1 },
  });
  assert.deepEqual(countProblems([]), {});
});

test("기준 목록: 늘어나면 막고 · 같으면 통과 · 줄면 통과하고 알림", () => {
  const baseline = { "a.ts": { line: 2 } };
  const entry = (rule, count, base, path = "a.ts") => ({ path, rule, count, base });
  assert.deepEqual(compareBaseline({ "a.ts": { line: 3 } }, baseline, ["a.ts"]), { over: [entry("line", 3, 2)], under: [] });
  assert.deepEqual(compareBaseline({ "a.ts": { line: 2 } }, baseline, ["a.ts"]), { over: [], under: [] });
  assert.deepEqual(compareBaseline({ "a.ts": { line: 1 } }, baseline, ["a.ts"]), { over: [], under: [entry("line", 1, 2)] });
  assert.deepEqual(compareBaseline({}, baseline, ["a.ts"]), { over: [], under: [entry("line", 0, 2)] });
});

test("기준 목록: 없는 파일 · 없는 규칙은 0 · 검사하지 않은 파일은 알리지 않음", () => {
  const baseline = { "a.ts": { line: 2 }, "other.ts": { line: 5 } };
  assert.deepEqual(compareBaseline({ "new.ts": { line: 1 } }, baseline, ["new.ts"]), { over: [{ path: "new.ts", rule: "line", count: 1, base: 0 }], under: [] });
  assert.deepEqual(compareBaseline({ "a.ts": { line: 2, "nested-ternary": 1 } }, baseline, ["a.ts"]).over, [{ path: "a.ts", rule: "nested-ternary", count: 1, base: 0 }]);
});

test("같은 className 이 서로 다른 파일 3곳 이상이면 목록 (클래스 2개 이상인 고정 값만)", () => {
  const file = (path, ...names) => ({ path, text: `export const A = () => <>${names.map((n) => `<i className="${n}" />`).join("")}</>;\n` });
  const files = [file("a.tsx", "flex gap-2", "hidden", "x y"), file("b.tsx", "flex gap-2", "hidden", "x y", "x y"), file("c.tsx", "flex gap-2", "hidden")];
  assert.deepEqual(repeatedClasses(files), [{ className: "flex gap-2", paths: ["a.tsx", "b.tsx", "c.tsx"] }]);
  assert.deepEqual(repeatedClasses(files.slice(0, 2)), []);
});
