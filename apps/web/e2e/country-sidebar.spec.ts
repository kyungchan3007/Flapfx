// 작업 0361 2단계 — 여행 물가 "싼 곳 · 비슷한 곳 · 비싼 곳" 목록 → 나라 사이드바(1024px 이상) · 바텀 시트(1024px 미만) e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요구: 나라를 누르면 나라 페이지로 넘어가지 않고 사이드바 · 시트로 연다 · 나라 이름은 HTML 에서 /prices/[code] 링크로 남고 누를 때만 가로챔 ·
//         넓은 화면 오른쪽 420px · 뒤를 덮지 않고 본문을 왼쪽으로 밀어냄(목록 세 칸이 보이고 누를 수 있음 · 좁아지면 한 줄로 쌓임) · 뒤 스크롤 잠그지 않음 ·
//         좁은 화면 아래 78% 시트 · 뒤를 어둡게 덮고 스크롤 잠금 · 바깥 누르면 닫힘 · 연 채로 다른 나라 · ‹ › · "n / 전체" · 내용(경로 · 물가 문장 · 값 · 예산 · 다음으로 볼 것 · 자세히 보기) ·
//         dialog · 포커스 안으로 · 닫으면 누른 곳으로 · Esc · 세 폭 1440 · 900 · 375 · 움직임 모양(모션 A · 옆으로 바뀜)은 @design 이라 여기서 보지 않음 · 움직임 줄이기는 바로
//   기존 표시 그대로: price-bands · price-band-link(목록의 나라 이름 링크 · href /prices/XXX)
//   builder 가 다는 표시(data-testid)
//     country-sidebar          dialog 상자(role="dialog" · 이름에 나라 이름 · 열린 동안만 화면에 있음 · 닫히면 숨김 또는 없음)
//     country-side-backdrop    뒤를 덮는 막 — 시트(1024 미만)에만 · 사이드바에는 없음
//     country-side-close       ✕ 닫기(접근 이름 "닫기") · country-side-prev · country-side-next(‹ ›  접근 이름 "앞 나라" · "다음 나라" · 처음 · 끝에서 disabled) · country-side-pos("n / 전체")
//     country-side-crumb       "여행 물가 › 일본" · country-side-title 물가 문장(나라 페이지 제목 규칙 그대로) · (작업 0397: country-side-answer 한 줄 답은 지움)
//     country-side-value       물가 값(숫자 · 목록의 "물가 N" 과 같음) · country-side-budget "약 N원" 하루 예산 예시
//     country-side-next-card   다음으로 볼 것 카드(2~3장 · 환전은 통화가 있을 때만) · 카드마다 링크 하나
//     country-side-detail      맨 아래 "{나라} 물가 자세히 보기 ›" 링크 → /prices/XXX
//   열린 동안 본문 밀어내기(1024 이상): price-bands 의 오른쪽 끝이 패널 왼쪽(화면 폭 − 420) 안
//   0360 노선 카드 "{나라} 자세히 보기 ›"(route-card-detail)도 이 사이드바를 엶 — 0360 이 합쳐진 뒤에만 돌아감(없으면 건너뜀)
import { type Locator, type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const links = (page: Page) => tid(page, "price-bands").locator('[data-testid="price-band-link"]');
const side = (page: Page) => tid(page, "country-sidebar");
const box = async (loc: Locator) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("화면에 없음");
  return b;
};
const SIDE_W = 420;

async function open(page: Page, width = 1440, height = 900) {
  await page.emulateMedia({ reducedMotion: "reduce" }); // 크기 · 위치는 움직임이 끝난 모양으로 잼(모양은 @design)
  await page.setViewportSize({ width, height });
  await page.goto("/prices");
  await expect(tid(page, "price-bands")).toBeVisible();
  await hydrated(links(page).first());
}
/** 열기: DOM 클릭(Playwright 마우스 클릭은 누르기 전에 페이지를 먼저 움직임 · 0356 에서 확인) — 하이드레이션 전 클릭은 링크 이동이라 열릴 때까지 확인 */
async function openAt(page: Page, i = 0) {
  const link = links(page).nth(i);
  await link.scrollIntoViewIfNeeded();
  await link.evaluate((el) => (el as HTMLElement).click());
  await expect(side(page)).toBeVisible();
  return link;
}

test.describe("접근성 · 움직임 (작업 0361)", () => {

  test("움직임 줄이기: 누르자마자 최종 크기로 열림(1ms 넘는 진행 중 움직임 없음) · 닫으면 바로", async ({ page }) => {
    await open(page, 1440);
    await openAt(page);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.effect && Number(a.effect.getComputedTiming().duration) > 1 && a.effect.getComputedTiming().iterations !== Number.POSITIVE_INFINITY && a.playState === "running").length);
    expect(running).toBe(0);
    expect(Math.abs((await box(side(page))).width - SIDE_W)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden({ timeout: 300 });
  });

  test("움직임 있음: 열린 뒤 2초 안에 내용이 보이고 닫으면 2초 안에 사라지며 포커스가 누른 링크로 (모양은 @design)", async ({ page }) => {
    await open(page, 1440);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const link = links(page).nth(1);
    await link.scrollIntoViewIfNeeded();
    await link.evaluate((el) => (el as HTMLElement).click());
    await expect(tid(page, "country-side-crumb")).toBeVisible({ timeout: 2000 });
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden({ timeout: 2000 });
    await expect(link).toBeFocused();
  });
});
