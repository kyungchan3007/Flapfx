// e2e 고르기 단위 테스트 (작업 0499 1단계) — 대상 develop 도 두 프로젝트 · 연결표 밖이면 전체
import assert from "node:assert/strict";
import { test } from "node:test";
import { selectE2e } from "./e2e-select.mjs";

const WIDE = "넓은 화면";
const PHONE = "휴대폰";
const MAP = {
  smoke: ["home.spec.ts"],
  "apps/web/src/features/home/": ["home.spec.ts", "home-bars.spec.ts"],
  "apps/web/src/features/back-to-top/": ["back-to-top.spec.ts"],
};

test("develop · 연결표 안 파일 → selected · 넓은 화면 + 휴대폰", () => {
  const r = selectE2e(["apps/web/src/features/back-to-top/a.tsx"], { target: "develop", map: MAP });
  assert.equal(r.mode, "selected");
  assert.deepEqual(r.specs, ["back-to-top.spec.ts"]);
  assert.deepEqual(r.projects, [WIDE, PHONE]);
});

test("develop · 연결표 밖 화면 파일 → full (smoke 없음) · spec 비어 있음 · 두 프로젝트", () => {
  const r = selectE2e(["apps/web/src/bff/proxy.ts"], { target: "develop", map: MAP });
  assert.equal(r.mode, "full");
  assert.deepEqual(r.specs, []);
  assert.deepEqual(r.projects, [WIDE, PHONE]);
});

test("develop · 연결표 안 + 밖이 섞이면 full", () => {
  const r = selectE2e(["apps/web/src/features/home/a.ts", "apps/web/src/bff/proxy.ts"], { target: "develop", map: MAP });
  assert.equal(r.mode, "full");
});

test("연결표에 smoke 가 있어도 어떤 결과도 mode smoke 를 내지 않음", () => {
  for (const files of [["apps/web/src/bff/proxy.ts"], [".github/workflows/checks.yml"], ["apps/web/e2e/helpers.ts"]]) {
    assert.notEqual(selectE2e(files, { target: "develop", map: MAP }).mode, "smoke", files.join());
  }
});

test("main 은 그대로 full · 조용한 파일은 none", () => {
  assert.equal(selectE2e(["apps/web/src/features/home/a.ts"], { target: "main", map: MAP }).mode, "full");
  assert.equal(selectE2e(["docs/a.md"], { target: "develop", map: MAP }).mode, "none");
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0499 2단계 — import 그래프로 보완 (테스트 먼저)
//   [계약] selectE2e(files, { target, map, graph })
//     graph 없음(undefined) : 그래프를 쓰지 않음 (예전 동작)
//     graph = { pages: string[], specs: string[] } : develop 의 selected 는 연결표 spec ∪ graph.specs (이름순 · 중복 없음)
//     graph = null          : 그래프 실패 → mode full (specs [] · 두 프로젝트 · reason 에 그래프 실패)
//     공통 파일(apps/web/src/app/globals.css · app/layout.tsx · packages/ui/src/** · apps/web/src/shared/nav*)이 바뀌었고
//       graph.pages 가 COMMON_PAGE_LIMIT(3) 개 이상이면 mode full (reason 에 공통 파일 이름)
//       3 개 미만이면 selected (합집합)
//     export const COMMON_PAGE_LIMIT = 3
//     main · none 은 그래프와 상관없이 그대로
// ─────────────────────────────────────────────────────────────────────────────
import * as selectModule from "./e2e-select.mjs";

const COMMON_PAGE_LIMIT = 3;

const pages = (n) => Array.from({ length: n }, (_, i) => `apps/web/src/app/p${i}/page.tsx`);

test("공통 파일 기준 숫자는 3", () => {
  assert.equal(selectModule.COMMON_PAGE_LIMIT, 3);
});

test("그래프 합집합: develop selected 는 연결표 spec ∪ 그래프 spec (이름순 · 중복 없음)", () => {
  const graph = { pages: pages(1), specs: ["calc.spec.ts", "home.spec.ts"] };
  const r = selectE2e(["apps/web/src/features/home/a.ts"], { target: "develop", map: MAP, graph });
  assert.equal(r.mode, "selected");
  assert.deepEqual(r.specs, ["calc.spec.ts", "home-bars.spec.ts", "home.spec.ts"]);
  assert.deepEqual(r.projects, [WIDE, PHONE]);
});

test("그래프 합집합: 연결표 밖 파일이어도 그래프가 이어 주면 연결표 밖 전체 규칙이 먼저 (full)", () => {
  const r = selectE2e(["apps/web/src/bff/proxy.ts"], { target: "develop", map: MAP, graph: { pages: pages(1), specs: ["calc.spec.ts"] } });
  assert.equal(r.mode, "full");
});

test("그래프 실패(null) → 전체 · reason 에 그래프", () => {
  const r = selectE2e(["apps/web/src/features/home/a.ts"], { target: "develop", map: MAP, graph: null });
  assert.equal(r.mode, "full");
  assert.deepEqual(r.specs, []);
  assert.deepEqual(r.projects, [WIDE, PHONE]);
  assert.match(r.reason ?? "", /그래프/);
});

test("그래프 실패여도 조용한 파일뿐이면 none", () => {
  assert.equal(selectE2e(["docs/a.md"], { target: "develop", map: MAP, graph: null }).mode, "none");
});

test("공통 파일 + 페이지 3개 이상 → 전체 (reason 에 공통 파일 이름)", () => {
  for (const file of ["apps/web/src/app/globals.css", "apps/web/src/app/layout.tsx", "packages/ui/src/components/text/a.tsx", "apps/web/src/shared/nav/menu.tsx"]) {
    const r = selectE2e([file], { target: "develop", map: { ...MAP, "packages/ui/src/": ["common-design.spec.ts"], "apps/web/src/app/": ["home.spec.ts"], "apps/web/src/shared/nav": ["home.spec.ts"] }, graph: { pages: pages(COMMON_PAGE_LIMIT), specs: ["home.spec.ts"] } });
    assert.equal(r.mode, "full", file);
    assert.match(r.reason ?? "", new RegExp(file.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")), file);
  }
});

test("공통 파일이어도 페이지 3개 미만이면 selected · 공통 파일이 아니면 페이지가 많아도 selected", () => {
  const map = { ...MAP, "packages/ui/src/": ["common-design.spec.ts"] };
  const few = selectE2e(["packages/ui/src/a.tsx"], { target: "develop", map, graph: { pages: pages(COMMON_PAGE_LIMIT - 1), specs: ["calc.spec.ts"] } });
  assert.equal(few.mode, "selected");
  assert.deepEqual(few.specs, ["calc.spec.ts", "common-design.spec.ts"]);
  const notCommon = selectE2e(["apps/web/src/features/home/a.ts"], { target: "develop", map, graph: { pages: pages(9), specs: ["home.spec.ts"] } });
  assert.equal(notCommon.mode, "selected");
});

test("main · 그래프 없음은 그대로", () => {
  assert.equal(selectE2e(["apps/web/src/app/globals.css"], { target: "main", map: MAP, graph: null }).mode, "full");
  const noGraph = selectE2e(["apps/web/src/app/globals.css"], { target: "develop", map: { ...MAP, "apps/web/src/app/": ["home.spec.ts"] } });
  assert.equal(noGraph.mode, "selected", "graph 를 안 주면 예전 동작");
});
