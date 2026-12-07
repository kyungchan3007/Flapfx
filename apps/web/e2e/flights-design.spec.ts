// 작업 0211 (#250) — /flights: 싼 달이 같으면 한 번만 · 3D 비행기가 서는 자리를 이름표가 피함
import { expect, test } from "@playwright/test";

test.describe("/flights 디자인 (작업 0211)", () => {

  test("'최저' 꼬리표가 노란 점 · 끝 말풍선 · 최고 꼬리표를 가리지 않고 그래프 안에 있음 (작업 0218 그래프 2D)", async ({ page }) => {
    await page.goto("/flights");
    await page.waitForTimeout(600);
    const chart = page.locator('[data-testid="travel-graph"] [data-testid="line-chart"]');
    await chart.scrollIntoViewIfNeeded();
    await page.waitForTimeout(5500);
    const min = chart.locator('[data-testid="chart-mark"][data-kind="min"]');
    await expect(min).toBeVisible();
    const mb = await min.boundingBox();
    const svg = await chart.boundingBox();
    if (!mb || !svg) throw new Error("화면에 없음");
    expect(mb.x).toBeGreaterThanOrEqual(svg.x - 1);
    expect(mb.x + mb.width).toBeLessThanOrEqual(svg.x + svg.width + 1);
    expect(mb.y + mb.height).toBeLessThanOrEqual(svg.y + svg.height + 1);
    const others = chart.locator('[data-testid="chart-end-bubble"], [data-testid="chart-mark"][data-kind="max"]');
    for (let i = 0; i < (await others.count()); i++) {
      const o = await others.nth(i).boundingBox();
      if (!o) continue;
      const hit = mb.x < o.x + o.width && o.x < mb.x + mb.width && mb.y < o.y + o.height && o.y < mb.y + mb.height;
      expect(hit, `최저 꼬리표가 ${i + 1}번째 말풍선 · 꼬리표와 겹침`).toBe(false);
    }
  });
});
