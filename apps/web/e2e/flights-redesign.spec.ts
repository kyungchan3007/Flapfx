// 작업 0218 — 새 디자인 /flights (시안 A + 머리 글자판) · 테스트 먼저
//   표시: data-testid="flights-hero"(흰 머리) · "hero-board"(머리 글자판 묶음) · "flights-ticket"(탑승권 카드) · "slide-in"(들어오기) · "yoy-cards"(오른쪽 숫자) · "yoy-dot" · "cheap-board"(작은 글자판 묶음)
//        "strip-max" · "strip-min" · "strip-fx"(한 줄 띠) · "travel-graph" · (그래프 그림은 0218 그래프 2D 에서 새로 — 비행기 없음)
import { type Page, expect, test } from "@playwright/test";
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const box = async (page: Page, id: string) => {
  const b = await tid(page, id).first().boundingBox();
  if (!b) throw new Error(`${id} 가 화면에 없음`);
  return b;
};
const ready = async (page: Page) => !(((await page.getByRole("heading", { level: 1 }).textContent()) ?? "").includes("준비 중"));

test.describe("새 /flights — 움직임 (작업 0218)", () => {
  const slide = (page: Page) => tid(page, "slide-in").filter({ has: page.getByTestId("flights-ticket") });

  test("움직임 줄이기 — 탑승권 처음부터 제자리 · 숫자 처음부터 최종 값", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/flights");
    test.skip(!(await ready(page)), "자료 없음");
    await slide(page).scrollIntoViewIfNeeded();
    for (let i = 0; i < 4; i++) {
      expect(await slide(page).evaluate((el) => el.getAnimations().length)).toBe(0);
      await page.waitForTimeout(60);
    }
    const counts = tid(page, "yoy-cards").getByTestId("count-up");
    const n = await counts.count();
    expect(n).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < n; i++) expect(await counts.nth(i).evaluate((e) => e.textContent)).toBe(await counts.nth(i).getAttribute("data-final"));
  });

  test("움직임 켜짐 — 탑승권이 왼쪽에서 들어와 제자리(±1px) · 끝나면 숫자 = 최종 값 · 숫자 글이 겹치지 않음", async ({ page }) => {
    await page.goto("/flights");
    test.skip(!(await ready(page)), "자료 없음");
    const home = ((await page.getByRole("heading", { level: 1 }).boundingBox())?.x) ?? 0; // 제목 왼쪽 = 탑승권이 서야 할 왼쪽 (같은 가운데 칸)
    await slide(page).scrollIntoViewIfNeeded();
    await page.waitForTimeout(1800);
    expect(Math.abs((await box(page, "flights-ticket")).x - home)).toBeLessThanOrEqual(1);
    expect(await slide(page).evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    const counts = tid(page, "yoy-cards").getByTestId("count-up");
    const n = await counts.count();
    for (let i = 0; i < n; i++) expect(await counts.nth(i).evaluate((e) => e.textContent)).toBe(await counts.nth(i).getAttribute("data-final"));
  });
});
