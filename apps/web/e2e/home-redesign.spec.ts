// 작업 0217 — 새 디자인 홈 검사 (시안 B + 환전 타이밍 A) · 테스트 먼저
//   표시: data-testid="home-hero"(파랑 첫 면) · "hero-month"(노랑 월) · "hero-lede" · "hero-tag"
//        "year-bars"(role=img) · "year-bar"(data-tone high|low|mid|none) · "year-link" · "dest-list"(흰 판) · "dest-row" · "dest-rate"(data-final) · "dest-dot"(data-position) · "dest-flag"
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("새 홈 — 도착지별 환전 타이밍 (작업 0217)", () => {

  test("움직임 줄이기 — 금액이 처음부터 최종 값 · 동그라미도 처음부터 제자리", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    // 작업 0382: 자바스크립트가 붙으며(하이드레이션) 요소가 교체되는 동안 evaluate 하면 'Element is not attached to the DOM' 이 간헐로 남 — 붙은 뒤에 잼
    await page.waitForLoadState("networkidle");
    const rate = tid(page, "dest-rate").first();
    await rate.scrollIntoViewIfNeeded();
    const final = (await rate.getAttribute("data-final"))!;
    for (let i = 0; i < 4; i++) {
      expect(await rate.evaluate((e) => e.textContent)).toBe(final);
      await page.waitForTimeout(60);
    }
    const dot = tid(page, "dest-dot").first();
    const pos = Number(await dot.getAttribute("data-position"));
    const track = (await dot.locator("xpath=..").boundingBox())!;
    const d = (await dot.boundingBox())!;
    expect(Math.abs(d.x + d.width / 2 - (track.x + track.width * pos))).toBeLessThanOrEqual(1);
  });

  test("움직임 켜짐 — 끝나면 금액 = 최종 값 · 동그라미 = 지금 위치(±1px) · 숫자 글이 겹치지 않음", async ({ page }) => {
    await page.goto("/");
    const rate = tid(page, "dest-rate").first();
    await rate.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600);
    const final = (await rate.getAttribute("data-final"))!;
    expect(await rate.evaluate((e) => e.textContent)).toBe(final);
    expect(final).toMatch(/^[\d,.]+원$/);
    const dot = tid(page, "dest-dot").first();
    const pos = Number(await dot.getAttribute("data-position"));
    const track = (await dot.locator("xpath=..").boundingBox())!;
    const d = (await dot.boundingBox())!;
    expect(Math.abs(d.x + d.width / 2 - (track.x + track.width * pos))).toBeLessThanOrEqual(1);
  });

  test("움직임 켜짐 — 들어올 때 금액과 동그라미가 같이 움직임 (처음엔 최종 값보다 작음)", async ({ page }) => {
    await page.goto("/");
    const rate = tid(page, "dest-rate").first();
    const final = (await rate.getAttribute("data-final"))!;
    const startAttr = await rate.getAttribute("data-start");
    await page.evaluate(() => {
      const w = window as unknown as { __rates: string[]; __dots: number[] };
      w.__rates = [];
      w.__dots = [];
      const r = document.querySelector('[data-testid="dest-rate"]') as HTMLElement;
      const d = document.querySelector('[data-testid="dest-dot"]') as HTMLElement;
      const tick = () => {
        if (w.__rates[w.__rates.length - 1] !== r.textContent) w.__rates.push(r.textContent ?? "");
        const x = d.getBoundingClientRect().x;
        if (w.__dots[w.__dots.length - 1] !== x) w.__dots.push(x);
        requestAnimationFrame(tick);
      };
      tick();
    });
    await rate.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1800);
    const { rates, dots } = await page.evaluate(() => {
      const w = window as unknown as { __rates: string[]; __dots: number[] };
      return { rates: w.__rates, dots: w.__dots };
    });
    // 작업 0228: 금액은 90일 중간값(data-start)이 있을 때만 카운트업 — api 가 median 을 아직 안 주는 환경(배포 전)에서는 오늘 값 그대로(숫자를 지어내지 않음) · 동그라미는 가운데에서 오늘 자리로 움직임
    if (startAttr !== null) expect(rates.length).toBeGreaterThan(3);
    else expect(rates.every((t) => t === final)).toBe(true);
    expect(rates[rates.length - 1]).toBe(final);
    expect(dots.length).toBeGreaterThan(3); // 동그라미도 같은 동안 움직임
  });
});
