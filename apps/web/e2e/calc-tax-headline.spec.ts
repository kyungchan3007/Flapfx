// 작업 0464 — 직구 세금 제목 줄임 ("세금 약 N원이 붙습니다") · 큰 금액에서도 물건 값 칸이 밀리지 않음 · 숨은 알림은 원 단위
import { type Page, expect, test } from "@playwright/test";

const TITLE = /^세금 약 \d{1,3}(,\d{3})*(\.\d)?(만|억|조) 원이 붙습니다$/;
const CASES: [string, string][] = [["5000", "8"], ["99999", "13"], ["9999999999", "100"]];

const priceTop = (page: Page) => page.locator("#price").evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
const open = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/calc");
  await expect.poll(() => page.locator("#price").evaluate((e) => Object.keys(e).some((k) => k.startsWith("__reactFiber$")))).toBe(true);
  await page.evaluate(() => document.fonts.ready);
};

for (const width of [1440, 768, 390, 270]) {
  test(`${width}px — 세금 제목은 줄인 금액 · 물건 값 칸 위치가 빈칸 상태와 같음 · 알림은 원 단위`, async ({ page }) => {
    await open(page, width);
    const h1 = page.getByRole("heading", { level: 1 });
    await page.locator("#price").fill("");
    await expect(h1).toHaveText("물건 값을 넣어 보세요");
    const empty = await priceTop(page);
    for (const [price, duty] of CASES) {
      const name = `$${price} · ${duty}%`;
      await page.locator("#price").fill(price);
      await page.locator("#duty").fill(duty);
      await expect(h1, name).toHaveText(TITLE);
      // 강조는 금액 부분 ("원"은 밖)
      await expect(h1.getByTestId("emph"), name).toHaveText(/^\d{1,3}(,\d{3})*(\.\d)?(만|억|조)$/);
      expect(Math.abs((await priceTop(page)) - empty), `${name} 물건 값 칸 위치`).toBeLessThanOrEqual(1);
      const announce = (await page.getByTestId("calc-announce").textContent()) ?? "";
      expect(announce, `${name} 알림은 원 단위`).toMatch(/^모두 합쳐 예상 \d{1,3}(,\d{3})+원$/);
    }
  });
}
