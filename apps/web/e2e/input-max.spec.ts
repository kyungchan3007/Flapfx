// 작업 0463 추가 — 칸마다 최대 입력값 · 큰 숫자에도 화면 오류 없음 · 직구 계산 큰 제목 오류 문장
import { type Locator, type Page, expect, test } from "@playwright/test";

const attached = async (el: Locator) => {
  await expect(el).toBeVisible();
  await expect.poll(() => el.evaluate((e) => Object.keys(e).some((k) => k.startsWith("__reactFiber$")))).toBe(true);
};
const errorsOf = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
};
/** aria-describedby 가 가리키는 글 */
const described = (el: Locator) =>
  el.evaluate((e) => (e.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" "));
const top = async (el: Locator) => el.evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));

/** 한 글자씩 넣고, 최대를 넘는 글자 · 붙여 넣기는 안 들어감 */
const limit = async (el: Locator, max: string, over: string) => {
  await el.fill(max);
  await expect(el).toHaveValue(max);
  await el.fill(over);
  await expect(el, `${over} 붙여 넣기는 받지 않음`).toHaveValue(max);
};

test.describe("최대 입력값 (작업 0463 추가)", () => {
  test("/calc — 9 를 20번 · 최대에서 멈춤 · 안내 연결 · 아래 칸 안 밀림 · 관세율 101 안 들어감", async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto("/calc");
    const price = page.locator("#price");
    await attached(price);
    const shipping = page.locator("#shipping");
    const y = await top(shipping);
    await price.fill("");
    await price.pressSequentially("9".repeat(20));
    await expect(price).toHaveValue("9,999,999,999");
    expect(await described(price)).toContain("최대");
    await expect(page.getByText(/최대 9,999,999,999/).filter({ visible: true }).first()).toBeVisible();
    expect(Math.abs((await top(shipping)) - y), "최대 안내가 떠도 아래 칸 위치").toBeLessThanOrEqual(1);
    await expect(page.getByTestId("input-max-announce")).toContainText("최대 9,999,999,999까지");
    await expect(page.getByTestId("input-max-announce")).toHaveAttribute("aria-live", "polite");
    await price.press("."); // 소수 2자리까지
    await price.pressSequentially("999");
    await expect(price).toHaveValue("9,999,999,999.99");

    await limit(shipping, "9,999,999,999.99", "12345678901");
    await page.getByTestId("combined-add").click();
    await limit(page.getByTestId("combined-item").last().getByRole("textbox"), "1.25", "1.255");

    const duty = page.locator("#duty");
    await duty.pressSequentially("101");
    await expect(duty).toHaveValue("10");
    await limit(duty, "100", "101");
    await limit(duty, "99.99", "100.01");
    await expect(page.locator("main")).not.toContainText("100 이하");
    expect(errors).toEqual([]);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("환산 금액 — 9 를 20번 눌러도 화면 오류 없음 @wide", async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto("/currencies/USD");
    const amount = page.getByTestId("converter").locator("input");
    await attached(amount);
    await amount.fill("");
    await amount.pressSequentially("9".repeat(20));
    await expect(amount).toHaveValue("9,999,999,999");
    expect(await described(amount)).toContain("최대");
    await expect(page.getByTestId("converter-board").getByTestId("flap-board")).toHaveAttribute("aria-label", /^\d[\d,]*원$/);
    expect(errors).toEqual([]);
  });

  test("/prices — 예산 999,999,999 · 일수 365 · 칸 이름 @wide", async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto("/prices");
    const budget = page.getByTestId("budget");
    const daily = budget.getByRole("textbox", { name: "한국에서 하루 쓰는 돈 (원)" });
    const days = budget.getByRole("textbox", { name: "일수" });
    await attached(daily);
    await daily.fill("");
    await daily.pressSequentially("9".repeat(12));
    await expect(daily).toHaveValue("999,999,999");
    expect(await described(daily)).toContain("최대");
    await days.fill("");
    await days.pressSequentially("366");
    await expect(days).toHaveValue("36");
    await limit(days, "365", "366");
    expect(await described(days)).toContain("최대");
    await expect(budget.getByTestId("budget-total")).toBeVisible(); // 최대까지 넣을 수 있는 값은 계산됨
    expect(errors).toEqual([]);
  });
});

// 물건 값 칸 위치 — 작업서의 시안 측정값
// 작업 0496: 머리 설명 문장을 뺀 뒤의 측정값(이전 429 · 500 · 548 · 574 · 588) — 오류가 나도 칸이 움직이지 않음은 그대로
// 작업 0506: 270 은 시안 측정값이 없어(null) 처음 잰 자리를 기준으로 — 오류가 나도 같은 자리 · 칸이 화면 안
const PRICE_TOP: [number, number | null][] = [[1440, 387], [768, 458], [767, 506], [390, 532], [320, 532], [270, null]];
const ERROR_TITLE = "입력한 값을 확인해 주세요";

test.describe("직구 계산 큰 제목 — 오류 (작업 0463 추가)", () => {
  for (const [width, y] of PRICE_TOP) {
    test(`${width}px — 고정 문장 · ${width <= 767 ? "두 줄" : "한 줄"} · 강조 없음 · 물건 값 칸 ${y === null ? "화면 안 · 오류에도 그대로" : `${y}px`}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/calc");
      const price = page.locator("#price");
      await attached(price);
      await page.evaluate(() => document.fonts.ready);
      const h1 = page.getByRole("heading", { level: 1 });
      await expect(h1).toContainText("세금 없이 받습니다");
      const base = y ?? (await top(price));
      expect(Math.abs((await top(price)) - base), "오류 전 물건 값 칸 위치").toBeLessThanOrEqual(1);
      const box = (await price.boundingBox())!;
      expect(box.x, "물건 값 칸 왼쪽").toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, "물건 값 칸 오른쪽").toBeLessThanOrEqual(width);
      await price.fill("0");
      await expect(h1).toHaveText(ERROR_TITLE);
      await expect(h1).toHaveAccessibleName(ERROR_TITLE);
      await expect(h1.getByTestId("emph")).toHaveCount(0);
      const rows = await h1.evaluate((h) => {
        const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        const tops = new Set<number>();
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const r = document.createRange();
          r.selectNodeContents(n);
          for (const x of r.getClientRects()) if (x.width > 2) tops.add(Math.round(x.top / 8));
        }
        return tops.size;
      });
      expect(rows, "제목 줄 수").toBe(width <= 767 ? 2 : 1);
      expect(Math.abs((await top(price)) - base), "오류일 때 물건 값 칸 위치").toBeLessThanOrEqual(1);
      await expect(page.getByTestId("calc-announce")).toHaveText("물건 값은 0보다 커야 합니다");
    });
  }
});
