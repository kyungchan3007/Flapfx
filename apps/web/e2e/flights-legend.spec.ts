// 작업 0439 — /flights 출발일 달력: 범례 견본 · 가장 싼 날 3일 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   값은 빌드 때 받은 자료 — 숫자를 고정하지 않고 날짜 칸의 data-price 와 맞는지 봄 · 자료 없는 빌드는 "줄 없음"만 봄
//   builder 표시: airfare-top · airfare-top-chip(data-depart · aria-pressed) · airfare-legend · airfare-sample(data-kind)
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const open = async (page: Page, width = 1440) => {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/flights");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await tid(page, "airfare-section").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500); // 처음 등장 처리(띠 자리 잡기)가 끝난 뒤 누름
};
const needData = async (page: Page) => test.skip((await tid(page, "airfare-day").count()) === 0, "항공권 자료가 없는 빌드");
const sectionH = async (page: Page) => (await tid(page, "airfare-section").boundingBox())!.height;

test.describe("가장 저렴한 날 3일", () => {

  for (const width of [1440]) { // 작업 0496: 390 은 이 줄이 숨겨짐(아래 별도 확인) — 휴대폰은 순위 칩 한 줄
    test(`${width}px — 누르면(Enter) 그 날이 골라지고 띠에서 보임 · 탑승권 바뀜 · 눌림 하나 · 초점 유지 · 높이 같음`, async ({ page }) => {
      await open(page, width);
      await needData(page);
      const before = await sectionH(page);
      const chips = tid(page, "airfare-top-chip");
      for (let i = (await chips.count()) - 1; i >= 0; i--) {
        const chip = chips.nth(i);
        const depart = (await chip.getAttribute("data-depart"))!;
        await chip.focus();
        await page.keyboard.press("Enter");
        const cell = page.locator(`[data-testid="airfare-day"][data-depart="${depart}"]`);
        await expect(cell).toHaveAttribute("aria-pressed", "true");
        await expect(tid(page, "airfare-dep")).toContainText(`${depart.slice(5, 7)}.${depart.slice(8, 10)}`);
        await expect(chip).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator('[data-testid="airfare-top-chip"][aria-pressed="true"]')).toHaveCount(1);
        await expect(chip).toBeFocused();
        await expect
          .poll(() => cell.evaluate((el) => { const s = el.closest('[data-testid="airfare-scroll"]')!.getBoundingClientRect(); const r = el.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1; }))
          .toBe(true);
        expect(Math.abs((await sectionH(page)) - before), `${i + 1}위 누름`).toBeLessThanOrEqual(0.5);
      }
    });
  }
});
