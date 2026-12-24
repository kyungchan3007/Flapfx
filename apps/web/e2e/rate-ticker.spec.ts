// 작업 0399 — 흐르는 환율 띠 e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   홈: hero 캐러셀 맨 아래(알약 · ‹ › 아래)에 띠 · 바닥 고정 띠 없음 · 높이 52px(휴대폰 44px)
//   홈 밖(통화 · 통화 상세 · 여행 물가 · 나라 물가 · 직구 계산 · 항공권 · 소개 · 404): 화면 바닥 고정(position fixed · bottom 0 · 높이 40px · 휴대폰 38px(작업 0400)) · 맨 아래에서 바닥 출처 띠를 안 가림 · 메뉴(z 50) · 시트(z 70)보다 아래
//   builder 가 만든 표시(shared/ticker/rate-ticker.tsx — 홈 · 바닥이 같은 부품) — 클래스 rt-*
//     [data-testid="rate-ticker"]  띠 루트(section · aria-label "오늘 환율") · data-variant="hero"(홈 hero 아래) | "fixed"(바닥 고정) · data-run="true"(흐름 켜짐 = 자바스크립트가 돌고 움직임 줄이기가 아닐 때) · data-held(손가락으로 만짐)
//     .rt-label  왼쪽 고정 라벨(안의 .rt-chip 이 테두리 알약) — 넓은 화면 "오늘 환율 · 11.27 기준" · 휴대폰 "오늘 환율"(날짜는 CSS 로 숨김)
//     .rt-view   흐르는 칸(overflow) — 흐름 켜짐이면 hidden · 꺼짐(자바스크립트 꺼짐 · 움직임 줄이기)이면 가로 스크롤 · .rt-track 이 CSS animation 으로 왼쪽으로(약 40px/초) · 마우스(.rt-view:hover) · 키보드 초점(:focus-within)이면 animation-play-state paused
//     ul.rt-row  항목 줄 — 읽히는 목록은 aria-hidden 이 없는 첫 줄 하나 · 두 번째(복사본)는 aria-hidden="true" · 복사본 링크 tabindex -1
//     [data-testid="rate-ticker-item"]  읽히는 줄의 항목 링크(a · href="/currencies/{코드}") — 안에 국기 · .rt-name · .rt-amount(금액) · .rt-sig(점 + 글 · 신호가 없으면 없음)
//   띠가 붙을 때 페이지 위치가 움직이지 않게 처음부터 아래 여백 확보 · 띠 글자 대비는 값을 기록만(.tmp/ticker-contrast.json · 4.5 미만이면 lead 에게)

import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("flapfx:intro-off", "1");
    } catch {}
  });
});

test.describe("움직임", () => {

  test("자바스크립트 꺼짐 — 서버 첫 그림에 띠 · 흐르지 않고 가로 스크롤", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? undefined });
    const page = await ctx.newPage();
    await page.goto("/currencies");
    // 휴대폰은 바닥 띠 대신 탭 바 — 자바스크립트 없이도 링크 다섯 (작업 0641)
    if (page.viewportSize()!.width < 640) {
      await expect(tid(page, "rate-ticker")).toBeHidden();
      await expect(page.getByRole("navigation", { name: "주요 페이지" }).getByRole("link")).toHaveCount(5);
      await ctx.close();
      return;
    }
    const t = tid(page, "rate-ticker");
    await expect(t).toHaveCount(1);
    expect(await t.locator('[data-testid="rate-ticker-item"]').count()).toBeGreaterThanOrEqual(3);
    expect(await page.locator(".rt-track").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    const s = await page.locator(".rt-view").evaluate((el) => ({ ox: getComputedStyle(el).overflowX, sw: el.scrollWidth, cw: el.clientWidth, left: el.scrollLeft }));
    expect(["auto", "scroll"]).toContain(s.ox);
    expect(s.sw).toBeGreaterThan(s.cw);
    expect(s.left).toBe(0);
    await ctx.close();
  });
});
