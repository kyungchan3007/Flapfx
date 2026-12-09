// 홈 — 작업 0169 (디자인 변경 ②) · 실행은 lead 가 PR 직전에 (빌드한 사이트를 읽음)
// 값은 날마다 · 자료 유무에 따라 달라서 동작 · 순서 · 문구만 봄 — 지수가 있을 때와 없을 때(지금 운영) 모두 맞아야 함
//   builder 가 다는 표시: id="today"(도착지별 환전 타이밍 · 작업 0233)  · data-testid="travel-graph" · data-testid="plane-route"
import { expect, test } from "@playwright/test";
import { openMenuIfCollapsed } from "./helpers";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

test("메뉴 '오늘 환율' → 홈의 도착지별 환전 타이밍 구역(#today)으로 (작업 0233 · 자세한 위치는 today-anchor.spec) @critical", async ({ page }) => {
  await page.goto("/currencies"); // 다른 페이지에서 시작
  await openMenuIfCollapsed(page);
  await page.getByRole("banner").getByRole("navigation").getByRole("link", { name: "오늘 환율", exact: true }).click();
  await expect(page).toHaveURL(/\/#일부러-실패$/);
  await expect(page.locator("#today")).toBeInViewport();
});
// 작업 0380: 제목 위 라벨 '여행 타이밍' 은 새 hero(시안)에 없어 라벨 위치 검사(작업 0351)는 지움
