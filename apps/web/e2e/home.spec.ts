// 홈 — 작업 0169 (디자인 변경 ②) · 실행은 lead 가 PR 직전에 (빌드한 사이트를 읽음)
// 값은 날마다 · 자료 유무에 따라 달라서 동작 · 순서 · 문구만 봄 — 지수가 있을 때와 없을 때(지금 운영) 모두 맞아야 함
//   builder 가 다는 표시: id="today"(도착지별 환전 타이밍 · 작업 0233)  · data-testid="travel-graph" · data-testid="plane-route"
import { expect, test } from "@playwright/test";
import { openMenuIfCollapsed } from "./helpers";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

test("여행 타이밍 — 지수가 없으면 '아직 받지 못했습니다' · 12달 막대 없음 / 있으면 'N월에 떠나세요.' · 12달 막대 (3D 비행기는 홈에 없음 · 작업 0217)", async ({ page }) => {
  await page.goto("/");
  const none = page.getByText("국제항공료 지수를 아직 받지 못했습니다");
  const title = page.getByText(/^\d+월에 떠나세요\.$/);
  await expect(none.or(title)).toBeVisible(); // 둘 중 하나는 반드시
  if (await none.isVisible()) {
    await expect(page.locator('[data-testid="year-bars"]')).toHaveCount(0);
  } else {
    // 작업 0493: 휴대폰(폭 < 640)은 가로 막대(year-hbars) · 넓은 화면은 세로 막대 svg 가 보임
    const phone = (page.viewportSize()?.width ?? 0) < 640;
    await expect(page.locator(phone ? '[data-testid="year-hbars"]' : '[data-testid="year-bars"]')).toBeVisible();
  }
  await expect(page.locator('[data-testid="plane-route"]')).toHaveCount(0);
});

test("메뉴 '오늘 환율' → 홈의 도착지별 환전 타이밍 구역(#today)으로 (작업 0233 · 자세한 위치는 today-anchor.spec) @critical", async ({ page }) => {
  await page.goto("/currencies"); // 다른 페이지에서 시작
  await openMenuIfCollapsed(page);
  await page.getByRole("banner").getByRole("navigation").getByRole("link", { name: "오늘 환율", exact: true }).click();
  await expect(page).toHaveURL(/\/#today$/);
  await expect(page.locator("#today")).toBeInViewport();
});
// 작업 0380: 제목 위 라벨 '여행 타이밍' 은 새 hero(시안)에 없어 라벨 위치 검사(작업 0351)는 지움
