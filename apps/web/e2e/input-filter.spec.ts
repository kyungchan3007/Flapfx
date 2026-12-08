// 작업 0463 — 입력칸 걸러내기 · 숫자 칸 자동 쉼표 · 검색칸 숫자 막기 (사용자 결정: 숫자는 입력 자체를 막음 · 쉼표는 자동 입력)
//   fill() 은 값을 한 번에 넣어 붙여 넣기와 같고, pressSequentially() 는 한 글자씩 치는 것
import { type Locator, type Page, expect, test } from "@playwright/test";

/** 하이드레이션 전 입력은 사라지거나 걸러지지 않음 */
const attached = async (el: Locator) => {
  await expect(el).toBeVisible();
  await expect.poll(() => el.evaluate((e) => Object.keys(e).some((k) => k.startsWith("__reactFiber$")))).toBe(true);
};
const open = async (page: Page, path: string, el: Locator) => {
  await page.goto(path);
  await attached(el);
};

test.describe("숫자 칸 — 숫자만 · 자동 쉼표 (작업 0463)", () => {

  test("/calc — 0 은 '0보다 커야' · 관세율 150 은 안 들어감 · 옛 오류 문구 없음 @wide @critical", async ({ page }) => {
    const price = page.locator("#price");
    await open(page, "/calc", price);
    await price.fill("0");
    await expect(page.getByTestId("calc-announce")).toHaveText("물건 값은 0보다 커야 합니다");
    await price.fill("350");
    await page.locator("#duty").fill("150");
    await expect(page.locator("#duty")).toHaveValue("");
    await expect(page.locator("#duty")).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("main")).not.toContainText(/0 이상의 숫자|0 ~ 100 사이|100 이하/);
  });
});
