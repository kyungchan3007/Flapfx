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
