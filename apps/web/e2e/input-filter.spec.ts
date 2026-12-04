// 작업 0463 — 입력칸 걸러내기 · 숫자 칸 자동 쉼표 · 검색칸 숫자 막기 (요청: "숫자 자체가 입력되면 안돼" · "쉼표는 자동으로 들어가게")
//   fill() 은 값을 한 번에 넣어 붙여 넣기와 같고, pressSequentially() 는 한 글자씩 치는 것
import { type Locator, type Page, expect, test } from "@playwright/test";

/** 하이드레이션 전 입력은 사라지거나 걸러지지 않음 */
const attached = async (el: Locator) => {
  await expect(el).toBeVisible();
  await expect.poll(() => el.evaluate((e) => Object.keys(e).some((k) => k.startsWith("__reactFiber$")))).toBe(true);
};
const typed = async (el: Locator, text: string) => {
  await el.fill("");
  await el.pressSequentially(text);
};
const open = async (page: Page, path: string, el: Locator) => {
  await page.goto(path);
  await attached(el);
};

test.describe("숫자 칸 — 숫자만 · 자동 쉼표 (작업 0463)", () => {
  test("/calc — 글자 · 기호 안 들어감 · 1,234,567 · 붙여 넣기 · 커서 그대로 · 칸 높이 같음", async ({ page }) => {
    const price = page.locator("#price");
    await open(page, "/calc", price);
    const height = async () => (await price.boundingBox())!.height;
    const before = await height();

    await page.getByTestId("combined-add").click();
    const extra = page.getByTestId("combined-item").last().getByRole("textbox");
    for (const el of [price, page.locator("#shipping"), extra]) {
      await typed(el, "1a-$e");
      await expect(el).toHaveValue("1");
      await typed(el, "1234.5");
      await expect(el).toHaveValue("1,234.5");
      await typed(el, "1.2.3");
      await expect(el).toHaveValue("1.23");
    }
    await typed(price, "1234567");
    await expect(price).toHaveValue("1,234,567");
    for (const [pasted, shown] of [["$1,234.50", "1,234.50"], ["1 234 567원", "1,234,567"], ["12.", "12."], [".", "."]]) {
      await price.fill(pasted);
      await expect(price, `붙여 넣기 ${pasted}`).toHaveValue(shown);
    }

    // 관세율 — 소수점 하나 · 쉼표 없음
    const duty = page.locator("#duty");
    await typed(duty, "a1,2.5.3%");
    await expect(duty).toHaveValue("12.53");
    await duty.fill("1234");
    await expect(duty).toHaveValue("1234");

    // 가운데 "4" 를 지우면 커서는 "123" 뒤에 남음
    await price.fill("1234567");
    await expect(price).toHaveValue("1,234,567");
    await price.evaluate((e: HTMLInputElement) => e.setSelectionRange(5, 5));
    await price.press("Backspace");
    await expect(price).toHaveValue("123,567");
    expect(await price.evaluate((e: HTMLInputElement) => [e.selectionStart, e.selectionEnd])).toEqual([3, 3]);
    await price.press("9");
    await expect(price).toHaveValue("1,239,567");
    expect(await price.evaluate((e: HTMLInputElement) => e.selectionStart)).toBe(5);

    await expect(price).toHaveAttribute("inputmode", "decimal");
    expect(Math.abs((await height()) - before)).toBeLessThanOrEqual(1);
  });

  test("/calc — 0 은 '0보다 커야' · 관세율 150 은 100 이하 안내 · '0 이상의 숫자' 문구 없음", async ({ page }) => {
    const price = page.locator("#price");
    await open(page, "/calc", price);
    await price.fill("0");
    await expect(page.getByTestId("calc-announce")).toHaveText("물건 값은 0보다 커야 합니다");
    await price.fill("350");
    await page.locator("#duty").fill("150");
    await expect(page.getByTestId("calc-announce")).toHaveText(/^관세율은 100 이하/);
    await expect(page.locator("#duty")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("main")).not.toContainText(/0 이상의 숫자|0 ~ 100 사이/);
  });

  test("환산 금액 · 여행 예산 — 같은 규칙 (일수 · 예산은 정수)", async ({ page }) => {
    const amount = page.getByTestId("converter").locator("input");
    await open(page, "/currencies/USD", amount);
    await typed(amount, "1a2-3$4.5e");
    await expect(amount).toHaveValue("1,234.5");
    await expect(page.getByTestId("converter-board").getByTestId("flap-board")).toHaveAttribute("aria-label", /^\d[\d,]*원$/);

    const daily = page.getByTestId("budget").getByRole("textbox", { name: "한국에서 하루 쓰는 돈 (원)" });
    await open(page, "/prices", daily);
    await typed(daily, "12a34.567원");
    await expect(daily).toHaveValue("1,234,567");
    const days = page.getByTestId("budget").getByRole("textbox", { name: "일수" });
    await typed(days, "1a.-0");
    await expect(days).toHaveValue("10");
  });
});

test.describe("검색칸 — 숫자 막기 (작업 0463)", () => {
  const check = async (el: Locator) => {
    await typed(el, "1U2S3D4");
    await expect(el).toHaveValue("USD");
    await el.fill("도쿄 2026 trip");
    await expect(el).toHaveValue("도쿄  trip");
  };

  test("통화 검색 · 통화 더보기 검색 · 홈 검색 · 여행지 시트", async ({ page }) => {
    const currency = page.getByTestId("currency-search").getByRole("combobox");
    await open(page, "/currencies", currency);
    await check(currency);

    await page.goto("/currencies/USD");
    await attached(page.locator("button[data-testid='currency-more']"));
    await page.getByTestId("currency-more").click();
    await check(page.getByTestId("currency-sidebar").getByRole("combobox"));

    const home = page.getByRole("combobox", { name: "동남아 도시 검색" }); // 홈 첫 장면 검색 (hero 와 같은 부품)
    await open(page, "/", home);
    await check(home);

    // 여행지 고르기 시트 (여행 물가 "다른 나라 보기")
    // 단추는 고른 곳이 있을 때만 보임
    await page.evaluate(() => localStorage.setItem("flapfx:picked", JSON.stringify({ v: 1, country: "JPN", city: "도쿄", budget: 0 })));
    await page.goto("/prices");
    const sheet = page.getByRole("dialog", { name: "어디로 떠나세요?" }).getByRole("combobox", { name: "여행지 검색" });
    await expect(async () => {
      await page.getByTestId("pick-trip-other").click();
      await expect(sheet).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    await check(sheet);
  });

  test("인트로 검색", async ({ browser, isMobile }) => {
    test.skip(isMobile, "인트로는 데스크톱에만 있음");
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByTestId("intro-loading")).toHaveCount(0, { timeout: 30_000 });
    const search = page.getByTestId("intro-search");
    await attached(search);
    await expect(search).toBeFocused(); // 1단계가 열려 칸이 입력을 받는 때 (그 전에는 inert)
    await check(search);
    await context.close();
  });
});
