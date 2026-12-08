// import 그래프 단위 테스트 (작업 0499 2단계 · 테스트 먼저 — import-graph.mjs 구현 전에는 FAIL 이 정상)
//
// [계약] import-graph.mjs (builder 가 만듦 · 이름 · 반환 모양을 바꾸려면 이 테스트 머리부터 고친다)
//   export function routeOf(pagePath)
//     "apps/web/src/app/page.tsx" → "/" · ".../app/prices/[code]/page.tsx" → "/prices/[code]"
//   export function pagesReaching(files, { root })
//     files : 저장소 루트 기준 바뀐 파일 · root : 저장소 루트(파일을 읽는 곳)
//     바뀐 파일을 (추이적으로) import 하는 apps/web/src/app/**/page.tsx 경로 배열 — 이름순 · 중복 없음
//     바뀐 파일이 page.tsx 자신이면 그 페이지 포함 · 상대 경로 · "@/" (apps/web/src/) · index 파일 · .ts/.tsx 확장자 생략을 풀어 줌
//     apps/web/src/app/layout.tsx · apps/web/src/app/globals.css 가 바뀌면 모든 페이지에 닿는 것으로 봄
//     apps/web 밖 · 어디에서도 import 되지 않는 파일은 []
//   export function specsOpening(pages, { root })
//     root/apps/web/e2e/*.spec.ts 를 읽어 goto("/경로") 가 그 페이지 경로를 여는 spec 이름 배열 (이름순)
//     정적 경로는 정확히 같을 때 · [code] 같은 동적 구간은 아무 한 구간(goto("/prices/JPN") · `/prices/${code}`)과 맞음 · goto(변수) 는 무시
//   export function graphSpecs(files, { root }) → { pages, specs }
//     root 에 apps/web/src/app 가 없으면 throw (e2e-select 가 전체로 돌리게)
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { graphSpecs, pagesReaching, routeOf, specsOpening } from "./import-graph.mjs";

function tree(files) {
  const root = mkdtempSync(join(tmpdir(), "hav-graph-"));
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(join(root, dirname(path)), { recursive: true });
    writeFileSync(join(root, path), body);
  }
  return { root, done: () => rmSync(root, { recursive: true, force: true }) };
}
const A = "apps/web/src/app";
const FILES = {
  [`${A}/layout.tsx`]: 'import "./globals.css";\nexport default function L() { return null; }\n',
  [`${A}/globals.css`]: "body{}\n",
  [`${A}/page.tsx`]: 'import { Home } from "@/features/home/home";\nexport default function P() { return Home(); }\n',
  [`${A}/prices/page.tsx`]: 'import { Price } from "../../features/prices/price";\nexport default Price;\n',
  [`${A}/prices/[code]/page.tsx`]: 'import { Detail } from "@/features/prices/detail";\nexport default Detail;\n',
  [`${A}/calc/page.tsx`]: 'import { Calc } from "@/features/calc";\nexport default Calc;\n',
  "apps/web/src/features/home/home.tsx": 'import { util } from "@/shared/util";\nexport const Home = () => util();\n',
  "apps/web/src/features/prices/price.tsx": 'import { util } from "../../shared/util";\nexport const Price = util;\n',
  "apps/web/src/features/prices/detail.tsx": 'export const Detail = () => null;\n',
  "apps/web/src/features/calc/index.tsx": "export const Calc = () => null;\n",
  "apps/web/src/shared/util.ts": "export const util = () => null;\n",
  "apps/web/src/shared/lonely.ts": "export const lonely = 1;\n",
  "apps/web/e2e/home.spec.ts": 'test("a", async ({ page }) => { await page.goto("/"); });\n',
  "apps/web/e2e/prices.spec.ts": 'test("a", async ({ page }) => { await page.goto("/prices"); });\n',
  "apps/web/e2e/detail.spec.ts": 'test("a", async ({ page }) => { await page.goto("/prices/JPN"); });\n',
  "apps/web/e2e/tpl.spec.ts": "test(\"a\", async ({ page }) => { const code = 'USD'; await page.goto(`/prices/${code}`); });\n",
  "apps/web/e2e/calc.spec.ts": 'test("a", async ({ page }) => { await page.goto("/calc"); });\n',
  "apps/web/e2e/dyn.spec.ts": 'test("a", async ({ page }) => { await page.goto(path); });\n',
};

test("routeOf: 페이지 파일 경로 → 주소", () => {
  assert.equal(routeOf(`${A}/page.tsx`), "/");
  assert.equal(routeOf(`${A}/prices/page.tsx`), "/prices");
  assert.equal(routeOf(`${A}/prices/[code]/page.tsx`), "/prices/[code]");
});

test("pagesReaching: 페이지가 직접 · 건너서 import 하는 파일 → 그 페이지 (별칭 · 상대 경로 · index)", () => {
  const t = tree(FILES);
  try {
    assert.deepEqual(pagesReaching(["apps/web/src/features/home/home.tsx"], { root: t.root }), [`${A}/page.tsx`]);
    assert.deepEqual(pagesReaching(["apps/web/src/features/calc/index.tsx"], { root: t.root }), [`${A}/calc/page.tsx`], "index 파일 · 별칭");
    assert.deepEqual(pagesReaching(["apps/web/src/features/prices/detail.tsx"], { root: t.root }), [`${A}/prices/[code]/page.tsx`]);
  } finally {
    t.done();
  }
});

test("pagesReaching: 여러 페이지가 건너 import 하는 공통 파일은 모든 페이지 (이름순 · 중복 없음)", () => {
  const t = tree(FILES);
  try {
    assert.deepEqual(pagesReaching(["apps/web/src/shared/util.ts"], { root: t.root }), [`${A}/page.tsx`, `${A}/prices/page.tsx`]);
  } finally {
    t.done();
  }
});

test("pagesReaching: 페이지 파일 자신 · 아무도 import 안 하는 파일 · 앱 밖 파일", () => {
  const t = tree(FILES);
  try {
    assert.deepEqual(pagesReaching([`${A}/calc/page.tsx`], { root: t.root }), [`${A}/calc/page.tsx`]);
    assert.deepEqual(pagesReaching(["apps/web/src/shared/lonely.ts"], { root: t.root }), []);
    assert.deepEqual(pagesReaching(["docs/a.md", "packages/ui/src/x.tsx"], { root: t.root }), []);
  } finally {
    t.done();
  }
});

test("pagesReaching: layout.tsx · globals.css 가 바뀌면 모든 페이지", () => {
  const t = tree(FILES);
  try {
    const all = [`${A}/calc/page.tsx`, `${A}/page.tsx`, `${A}/prices/[code]/page.tsx`, `${A}/prices/page.tsx`];
    assert.deepEqual(pagesReaching([`${A}/globals.css`], { root: t.root }), all);
    assert.deepEqual(pagesReaching([`${A}/layout.tsx`], { root: t.root }), all);
  } finally {
    t.done();
  }
});

test("specsOpening: goto 경로가 페이지 주소를 여는 spec · 동적 구간은 한 구간과 맞음 · 변수 goto 는 무시", () => {
  const t = tree(FILES);
  try {
    assert.deepEqual(specsOpening([`${A}/page.tsx`], { root: t.root }), ["home.spec.ts"]);
    assert.deepEqual(specsOpening([`${A}/prices/page.tsx`], { root: t.root }), ["prices.spec.ts"], "/prices 는 /prices/JPN 과 다름");
    assert.deepEqual(specsOpening([`${A}/prices/[code]/page.tsx`], { root: t.root }), ["detail.spec.ts", "tpl.spec.ts"]);
    assert.deepEqual(specsOpening([`${A}/calc/page.tsx`, `${A}/page.tsx`], { root: t.root }), ["calc.spec.ts", "home.spec.ts"]);
    assert.deepEqual(specsOpening([], { root: t.root }), []);
  } finally {
    t.done();
  }
});

test("graphSpecs: 바뀐 파일 → { pages, specs }", () => {
  const t = tree(FILES);
  try {
    assert.deepEqual(graphSpecs(["apps/web/src/features/prices/price.tsx"], { root: t.root }), { pages: [`${A}/prices/page.tsx`], specs: ["prices.spec.ts"] });
    assert.deepEqual(graphSpecs(["docs/a.md"], { root: t.root }), { pages: [], specs: [] });
  } finally {
    t.done();
  }
});

test("graphSpecs: 앱 폴더가 없으면 throw (고르기가 전체로 돌게)", () => {
  const t = tree({ "README.md": "x" });
  try {
    assert.throws(() => graphSpecs(["apps/web/src/a.ts"], { root: t.root }));
  } finally {
    t.done();
  }
});
