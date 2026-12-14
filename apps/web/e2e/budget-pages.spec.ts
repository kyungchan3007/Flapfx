// 작업 0560 — 예산별 고정 페이지: 첫 문장 · 칩 링크 · 직접 입력 · 높이 그대로 · 휴대폰 한 줄 · 404
//   빌드는 운영 API 값이라 곳 수 · 날짜는 꼴만 확인
import { type Page, expect, test } from "@playwright/test";

const AMOUNTS = ["50", "100", "200", "300"];
const sentence = (amount: string) => new RegExp(`^\\d+월 \\d+일 기준 ${amount}만원으로 갈 수 있는 곳 \\d+곳$`);
const chips = (page: Page) => page.getByRole("group", { name: "예산 고르기" });
/** 문서 맨 위에서 순위 목록까지 — hero 높이가 바뀌면 달라짐 */
const listTop = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
  return page.getByTestId("budget-list").evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
};

test("칩은 금액 주소 링크 · 키보드로 이동 · 첫 문장과 aria-current · 목록 위치 그대로", async ({ page }) => {
  await page.goto("/budget");
  await expect(page.getByText(sentence("100"))).toBeVisible();
  for (const amount of AMOUNTS) await expect(chips(page).getByRole("link", { name: `${amount}만`, exact: true })).toHaveAttribute("href", `/budget/${amount}`);
  const top = await listTop(page);

  for (const amount of AMOUNTS) {
    await chips(page).getByRole("link", { name: `${amount}만`, exact: true }).press("Enter");
    await expect(page).toHaveURL(new RegExp(`/budget/${amount}$`));
    await expect(page.getByText(sentence(amount))).toBeVisible();
    await expect(chips(page).locator('[aria-current="page"]')).toHaveText(`${amount}만`);
    expect(await listTop(page), amount).toBe(top);
  }
});

test("직접 입력은 주소를 바꾸지 않고 첫 문장만 그 자리에서 바뀜 · 목록 위치 그대로", async ({ page }) => {
  await page.goto("/budget/200");
  await expect(page.getByText(sentence("200"))).toBeVisible();
  await expect(page.getByLabel("예산 (1명)")).toHaveValue("2,000,000");
  const top = await listTop(page);
  await page.getByLabel("예산 (1명)").fill("1500000");
  await expect(page.getByText(sentence("150"))).toBeVisible();
  await expect(page).toHaveURL(/\/budget\/200$/);
  expect(await listTop(page)).toBe(top);
});

test("270 · 390 에서 첫 문장은 한 줄 @wide", async ({ page }) => {
  for (const width of [390, 270]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/budget/300");
    await page.evaluate(() => document.fonts.ready);
    const { lines, overflow } = await page.getByText(sentence("300")).evaluate((e) => {
      const range = document.createRange();
      range.selectNodeContents(e);
      return { lines: new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size, overflow: e.scrollWidth - e.clientWidth };
    });
    expect(lines, `${width}px`).toBe(1);
    expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
  }
});

test("목록에 없는 금액 주소는 404 @wide", async ({ request }) => {
  expect((await request.get("/budget/100")).status()).toBe(200);
  expect((await request.get("/budget/150")).status()).toBe(404);
});
