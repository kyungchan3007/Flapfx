// 작업 0455 PR 3 — gate 부품 검증: 바뀐 파일로 스토리북 층 고르기 (R12 · R13)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { needsStoryCheck, relatedFiles, selectLayers } from "./storybook-select.mjs";
import { isQuietPath } from "./quiet-paths.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ALL = ["ui", "web", "admin"];

test("R12 층 표: 부품 폴더 → 그 층", () => {
  assert.deepEqual(selectLayers(["packages/ui/src/components/form/button.tsx"]), ALL);
  assert.deepEqual(selectLayers(["packages/ui/src/styles/tokens.css"]), ALL);
  assert.deepEqual(selectLayers(["apps/web/src/shared/nav/site-nav.tsx"]), ["web"]);
  assert.deepEqual(selectLayers(["apps/web/src/features/prices/a.tsx"]), ["web"]);
  assert.deepEqual(selectLayers(["apps/web/src/app/layout.tsx"]), ["web"]);
  assert.deepEqual(selectLayers(["apps/admin/src/shared/ui/panel/panel.tsx"]), ["admin"]);
  for (const layer of ALL) assert.deepEqual(selectLayers([`storybook/${layer}/stories/a/b.stories.tsx`]), [layer], layer);
});

test("R12 테마 · 글꼴 파일도 그 층을 검사 (lead 결정)", () => {
  assert.deepEqual(selectLayers(["apps/web/src/app/globals.css"]), ["web"]);
  assert.deepEqual(selectLayers(["apps/web/src/app/pretendard.css"]), ["ui", "web"]);
  assert.deepEqual(selectLayers(["apps/web/public/fonts/a.woff2"]), ["ui", "web"]);
  assert.deepEqual(selectLayers(["apps/admin/src/app/globals.css"]), ["admin"]);
  assert.deepEqual(selectLayers(["apps/admin/src/app/page.tsx", "apps/web/public/og.png"]), []);
});

test("R12 storybook/ 공통 설정 · 설치 → 셋 다", () => {
  for (const f of ["storybook/package.json", "storybook/package-lock.json", "storybook/vitest.config.ts", "storybook/tsconfig.json"]) assert.deepEqual(selectLayers([f]), ALL, f);
});

test("R12 여러 층 → 겹침 없이 ui · web · admin 순서", () => {
  assert.deepEqual(selectLayers(["apps/admin/src/shared/ui/bars/bars.tsx", "apps/web/src/shared/a.ts", "apps/web/src/features/b.ts"]), ["web", "admin"]);
});

test("R12 해당 없음 → 없음 (이름이 비슷한 폴더 · 앱의 다른 곳 포함)", () => {
  assert.deepEqual(selectLayers([]), []);
  assert.deepEqual(selectLayers(["apps/web/src/shared-other/a.ts", "apps/admin/src/shared/search/match.ts", "packages/uix/a.ts", "storybooks/a.ts", ".agents/scripts/x.mjs", "docs/architecture.md"]), []);
});

test("R12 · R13 develop 대상 PR 에서만 — main 대상 · push · 로컬은 건너뜀", () => {
  assert.equal(needsStoryCheck({ GITHUB_BASE_REF: "develop" }), true);
  assert.equal(needsStoryCheck({ GITHUB_BASE_REF: "main" }), false);
  assert.equal(needsStoryCheck({ GITHUB_BASE_REF: "" }), false);
  assert.equal(needsStoryCheck({}), false);
});

test("R13 storybook/ 는 운영 e2e 불필요 경로 · 폴더 경계까지", () => {
  assert.equal(isQuietPath("storybook/ui/stories/a.stories.tsx"), true);
  assert.equal(isQuietPath("storybook/package-lock.json"), true);
  assert.equal(isQuietPath("storybooks/a.ts"), false);
  assert.equal(isQuietPath("apps/web/src/storybook/a.ts"), false);
});

test("R12 gate 에 부품 검증 단계 · 루트 storybook:test 명령 · 해당 없으면 한 줄", () => {
  const checks = readFileSync(join(REPO, ".agents/checks.sh"), "utf8");
  assert.match(checks, /storybook-select\.mjs/);
  assert.match(checks, /부품 검증/);
  assert.match(checks + readFileSync(join(REPO, ".agents/scripts/storybook-select.mjs"), "utf8"), /부품 검증 없음/);
  assert.ok(JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")).scripts["storybook:test"]);
});

const there = () => true;

test("작업 0513 연결 고르기: 부품 · 스토리가 바뀌면 그 파일만 · 문서는 뺌", () => {
  const files = ["apps/web/src/shared/nav/site-nav.tsx", "storybook/web/stories/nav/site-nav.stories.tsx", "docs/architecture.md"];
  assert.deepEqual(relatedFiles("web", files, there), files.slice(0, 2));
});

test("작업 0513 연결 고르기: 전역 파일 · 지운 파일 · 고를 것 없음 → 층 전체(null)", () => {
  const wide = [
    "storybook/vitest.config.ts",
    "storybook/web/.storybook/preview.tsx",
    "storybook/mocks/next-navigation.ts",
    "storybook/web/stories/_play/page.ts",
    "apps/web/src/app/globals.css",
    "apps/web/public/fonts/a.woff2",
  ];
  for (const f of wide) assert.equal(relatedFiles("web", [f, "apps/web/src/shared/a.tsx"], there), null, f);
  const gone = "apps/web/src/shared/gone.tsx";
  assert.equal(relatedFiles("web", [gone, "apps/web/src/shared/a.tsx"], (f) => f !== gone), null);
  assert.equal(relatedFiles("web", [], there), null);
  assert.equal(relatedFiles("web", ["docs/a.md"], there), null);
});

test("작업 0513 연결 고르기: 다른 층의 전역 파일은 이 층을 넓히지 않음", () => {
  const files = ["apps/admin/src/app/globals.css", "apps/web/src/shared/a.tsx"];
  assert.deepEqual(relatedFiles("web", files, there), files);
  assert.equal(relatedFiles("admin", files, there), null);
});

// 리뷰 꼭 고침 (PR #696) — 공용 패키지를 쓰는 층이 빠지면 그 층의 회귀가 PR 을 지나감
test("작업 0513 공용 패키지: packages/ui → ui · web · admin · 연결 고르기에도 그 파일이 넘어감", () => {
  const f = "packages/ui/src/components/form/button.tsx";
  assert.deepEqual(selectLayers([f]), ALL);
  for (const layer of ALL) assert.deepEqual(relatedFiles(layer, [f], there), [f], layer);
  const css = "packages/ui/src/styles/tokens.css";
  for (const layer of ALL) assert.equal(relatedFiles(layer, [css], there), null, layer);
});

test("작업 0513 공용 패키지: packages/shared → 셋 다 · package.json 은 층 전체", () => {
  assert.deepEqual(selectLayers(["packages/shared/src/api.ts"]), ALL);
  for (const f of ["packages/ui/package.json", "packages/shared/package.json"]) for (const layer of ALL) assert.equal(relatedFiles(layer, [f], there), null, `${layer} ${f}`);
});

test("작업 0513 공용 패키지: 스토리가 불러오지 않는 패키지 · 이름이 비슷한 폴더는 안 고름", () => {
  assert.deepEqual(selectLayers(["packages/edge/src/a.ts", "packages/config/tsconfig.json", "packages/sharedx/a.ts", "packages/uix/a.ts"]), []);
});
