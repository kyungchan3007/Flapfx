// 작업 0452 R4 · R5 — 색 값 검사 · node --test .agents/scripts/raw-color.test.mjs
// 약속: findRawColors(글, 저장소 기준 경로) → 걸린 것 배열(없으면 []) · 대상 밖 경로 · 테스트 파일은 []
//   .agents/raw-color-allow.json = [{ "file": 경로, "selector"?: 선택자, "reason": 이유 }]
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { findRawColors } from "./raw-color.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const TSX = "apps/web/src/zz.tsx";
const CSS = "apps/web/src/zz.css";
// 어드민 브랜치에는 apps/web 이 없음 — 웹 파일을 읽는 검사만 건너뜀 (작업 0485)
const NO_WEB = existsSync(join(ROOT, "apps/web")) ? false : "apps/web 없음 (어드민 브랜치)";

test("모든 hex · rgb(a) · hsl(a) 는 걸림", () => {
  for (const v of ["#fff", "#FFF8", "#f7c548", "#16246eCC", "rgb(1,2,3)", "rgba(22, 36, 110, .2)", "rgb(1 2 3 / 50%)", "hsl(10 20% 30%)", "hsla(10,20%,30%,.5)"]) {
    assert.ok(findRawColors(`.a { color: ${v}; }`, CSS).length > 0, v);
    assert.ok(findRawColors(`const s = { color: "${v}" };`, TSX).length > 0, v);
  }
  assert.ok(findRawColors('<div className="shadow-[0_1px_2px_rgba(0,0,0,.2)] bg-[#123456]" />', TSX).length > 0);
  for (const dir of ["apps/admin/src/a.css", "packages/ui/src/a.ts"]) assert.ok(findRawColors("a #123456", dir).length > 0, dir);
});

test("오탐 없음: 주석 · 주소의 # · 조각 링크 · svg 참조 · 문자 코드 · 토큰", () => {
  for (const text of [
    "// 하늘 종이 #EAF4F2\nconst a = 1;",
    "/* #254 rgba(0,0,0,0) */\n.a { color: var(--hav-surface); }",
    '<a href="#faq">x</a>',
    '<a href="#add">x</a>',
    'const u = "https://example.com/page#abc123";',
    '.a { fill: url(#fade); }',
    '<span>&#8203;</span>',
    ".a { color: color-mix(in srgb, var(--a) 50%, transparent); }",
    ".a { color: rgb(from var(--a) r g b / 50%); }",
    "#add { margin: 0; }",
  ]) assert.deepEqual(findRawColors(text, TSX), [], text);
});

test("대상 밖 · 테스트 파일 · tokens.css 는 통과", () => {
  for (const p of ["docs/a.md", "apps/api/src/a.ts", "apps/web/e2e/a.spec.ts", "apps/web/src/a.test.ts", "packages/ui/src/tokens.css"]) assert.deepEqual(findRawColors("#123456", p), [], p);
});

test("예외 목록: 이유 필수 · 있는 파일 · 보호 파일 · 기존 위반 목록(baseline) 없음", { skip: NO_WEB }, () => {
  const list = JSON.parse(readFileSync(join(ROOT, ".agents/raw-color-allow.json"), "utf8"));
  assert.ok(Array.isArray(list));
  for (const e of list) {
    assert.ok(existsSync(join(ROOT, e.file)), e.file);
    assert.ok(typeof e.reason === "string" && e.reason.trim().length > 5, e.file);
  }
  assert.match(readFileSync(join(ROOT, ".agents/protected.txt"), "utf8"), /^\.agents\/(raw-color-allow\.json|\*\*)$/m);
});

test("선택자 단위 예외는 그 선택자 밖의 색을 통과시키지 않음", () => {
  const list = JSON.parse(readFileSync(join(ROOT, ".agents/raw-color-allow.json"), "utf8"));
  for (const e of list.filter((x) => x.selector)) {
    assert.deepEqual(findRawColors(`${e.selector} { fill: #123456; }`, e.file), [], e.selector);
    assert.ok(findRawColors(".zz-not-allowed { fill: #123456; }", e.file).length > 0, `${e.file} 전체가 열림`);
  }
});

// 0455 R6 — 색 토큰 검사는 스토리에도 · storybook/** 도 대상 (빌드 결과 · 설치 폴더 제외)
test("0455 스토리 · storybook/** 의 색 값은 걸림", () => {
  const code = 'export const A = { args: { color: "#123456" } };';
  for (const p of ["storybook/ui/stories/data/stamp.stories.tsx", "storybook/web/stories/a.stories.tsx", "storybook/ui/.storybook/preview.tsx", "storybook/ui/.storybook/preview.css", "apps/web/src/a.stories.tsx", "packages/ui/src/components/data/a.stories.tsx"]) {
    assert.ok(findRawColors(code, p).length > 0, p);
  }
});

test("0455 토큰을 쓴 스토리 · storybook 설치 · 빌드 폴더는 통과", () => {
  assert.deepEqual(findRawColors('export const A = { args: { color: "var(--hav-sun)" } };', "storybook/ui/stories/a.stories.tsx"), []);
  for (const p of ["storybook/node_modules/x/a.css", "storybook/ui/storybook-static/a.css", "storybook/package.json"]) assert.deepEqual(findRawColors("#123456", p), [], p);
});
