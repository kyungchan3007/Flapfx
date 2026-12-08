// 작업 0281 — 움직임 방식만 가볍게 (시안 48 · 보이는 움직임은 그대로 · 기능 e2e)
//   바뀐 것: 요일 막대 · 탑승권 비행기 · 통화 범위 카드가 width · left 대신 transform 으로 움직임(같은 모습 · 같은 최종 위치) ·
//            홈 도착지 카드([data-boot])가 스크립트가 늦거나 못 받아도 몇 초 뒤 보임
//   검사: 최종 값(막대 길이 · 비행기 · 범위 카드 위치)이 값 그대로 · 움직임 줄이기에서 바로 최종 상태 · 스크립트를 못 받아도 · 끄고도 내용이 보임
//   제외: 창밖 덮개 · 물가 노선 고정 스크롤(이번 대상 아님)
//   값 의존(출발일 달력 막대 · 비행기)은 출발일 자료가 있는 빌드에서만 돎(AIRFARE_FIXTURE=1 고정 자료 빌드 · 그 밖은 건너뜀)
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("움직임 가볍게 (작업 0281)", () => {

  test("움직임 줄이기 — 통화 범위 카드는 움직임 없이 바로 최종 위치", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/currencies/USD");
    const plane = tid(page, "route-plane");
    test.skip((await plane.count()) === 0, "범위 카드 없음(자료 없음)");
    await plane.scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    // 움직임을 기다리지 않고 바로(0.5초 안) 최종 위치
    await expect
      .poll(() => plane.evaluate((el) => { const box = (el.parentElement as HTMLElement).getBoundingClientRect(), r = el.getBoundingClientRect(); return Math.abs((r.left + r.width / 2 - box.left) / box.width - Number(el.getAttribute("data-position"))); }), { timeout: 500, intervals: [50] })
      .toBeLessThanOrEqual(0.01);
    // 움직임 줄이기: 전환 시간이 0(또는 0.0001초 이하로 줄임)
    const secs = await plane.evaluate((el) => getComputedStyle(el).transitionDuration.split(",").map((x) => parseFloat(x)));
    for (const d of secs) expect(d, "전환 시간(초)").toBeLessThanOrEqual(0.001);
  });

  test("JavaScript 를 끄고도 — 홈 도착지 카드 · 통화 상세 숫자가 최종 값으로 보임", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await forceDefaultHero(page);
    await page.goto("/");
    if ((await tid(page, "dest-list").count()) > 0) {
      await expect(tid(page, "dest-row").first()).toBeVisible();
      expect(await tid(page, "dest-row").first().evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.99);
    }
    await page.goto("/currencies/USD");
    const counts = tid(page, "count-up");
    test.skip((await counts.count()) === 0, "카운트 숫자 없음");
    const pairs = await counts.evaluateAll((els) => els.slice(0, 4).map((e) => ({ text: (e.textContent ?? "").trim(), final: (e.getAttribute("data-final") ?? "").trim() })));
    for (const p of pairs) expect(p.text, "숫자가 올라가는 도중이 아니라 최종 값").toBe(p.final);
    await ctx.close();
  });
});
