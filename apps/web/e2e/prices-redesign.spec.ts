// 작업 0220 — 새 디자인 /prices (시안 B) · 테스트 먼저
//   표시: data-testid="prices-band"(첫 화면 파랑 띠) · "budget"(예산 카드 · 경계에 걸침) · "budget-day" · "budget-total"(카운트업) · "route-section"(작업 0230: 정적 자 자리의 노선 · 옛 "ruler"(role=img 한국 = 100 자) · "ruler-pin"(data-value · data-x · data-side) · "ruler-korea" · "price-bands"(세 칸 표)
import { type Page, expect, test } from "@playwright/test";
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const num = (s: string) => Number(s.replace(/[^\d.]/g, ""));
const ready = async (page: Page) => (await tid(page, "price-bands").count()) > 0;

test.describe("새 /prices — 예산 · 자 · 표 (작업 0220)", () => {
  test("예산 계산 — 같은 입력 → 같은 금액 · 하루 × 일수 = 전체 · 틀린 입력은 이유 @wide @smoke", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/prices");
    test.skip(!(await ready(page)), "자료 없음");
    const card = tid(page, "budget");
    const fields = card.getByRole("textbox");
    await fields.nth(0).fill("100,000");
    await fields.nth(1).fill("4");
    const day = num((await tid(page, "budget-day").innerText()) ?? "");
    expect(day).toBeGreaterThan(0);
    expect(num((await tid(page, "budget-total").getByTestId("count-up").getAttribute("data-final")) ?? "")).toBe(day * 4);
    await fields.nth(1).fill("2");
    await expect.poll(async () => num((await tid(page, "budget-total").getByTestId("count-up").getAttribute("data-final")) ?? "")).toBe(day * 2);
    await fields.nth(1).fill("366"); // 작업 0463: 한도(365) 넘는 입력은 받지 않고 안내
    await expect(fields.nth(1)).toHaveValue("2");
    await expect(card).toContainText("최대 365까지");
    await fields.nth(1).fill("0");
    await expect(card).toContainText("일수는 1 ~ 365일");
    await expect(card).toContainText("여행 하루 예산");
    await expect(page.locator("#budget")).toHaveCount(1);
  });

  test("카운트업 — 움직임 줄이기면 처음부터 최종 · 켜면 끝나서 최종 값과 같음 (겹치지 않음) @wide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/prices");
    test.skip(!(await ready(page)), "자료 없음");
    const total = tid(page, "budget-total").getByTestId("count-up");
    expect(await total.evaluate((e) => e.textContent)).toBe(await total.getAttribute("data-final"));
    const page2 = await page.context().newPage();
    await page2.goto("/prices");
    await page2.waitForTimeout(1800);
    const t2 = page2.locator('[data-testid="budget-total"] [data-testid="count-up"]');
    expect(await t2.evaluate((e) => e.textContent)).toBe(await t2.getAttribute("data-final"));
    await page2.close();
  });
});
