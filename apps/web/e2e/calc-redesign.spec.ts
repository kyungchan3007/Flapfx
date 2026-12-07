// 작업 0221 — 새 디자인 /calc (시안 A · 세관 꼬리표 · 수입물가 숫자 카드 · 과세환율 글자판) · 테스트 먼저
//   표시: data-testid="calc-tag-top"(남색 결론) · "calc-limit-bar"(한도까지 막대 · data-ratio) · "calc-tag-bottom"(영수증 내역) · "import-kpi"(숫자 카드 · 카운트업) · "customs-board"(관세청 값 글자판 묶음)
//   0208 크기 안정(calc-design · calc-gap)은 그대로 통과해야 함
import { type Page, expect, test } from "@playwright/test";
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const box = async (page: Page, id: string) => {
  const b = await tid(page, id).first().boundingBox();
  if (!b) throw new Error(`${id} 가 화면에 없음`);
  return b;
};
const setPrice = async (page: Page, v: string) => {
  await page.locator("#price").fill(v);
  await expect(page.locator("#price")).toHaveValue(v);
};

test.describe("새 /calc — 머리 · 꼬리표 (작업 0221)", () => {

  test("한도 막대 — 채움 = 물건 값 / 한도 (180 → 0.9 · 넘으면 가득) · 값을 바꿔도 카드 높이 같음", async ({ page }) => {
    await page.goto("/calc");
    await setPrice(page, "180");
    const bar = tid(page, "calc-limit-bar");
    await expect(bar).toContainText("한도");
    expect(Number(await bar.getAttribute("data-ratio"))).toBeCloseTo(0.9, 2);
    const track = (await bar.locator("[data-testid='calc-limit-fill']").locator("xpath=..").boundingBox())!;
    const fill = (await bar.locator("[data-testid='calc-limit-fill']").boundingBox())!;
    expect(Math.abs(fill.width / track.width - 0.9)).toBeLessThan(0.02);
    const h1 = (await box(page, "calc-result")).height;
    await setPrice(page, "201");
    expect(Number(await tid(page, "calc-limit-bar").getAttribute("data-ratio"))).toBeGreaterThanOrEqual(1);
    expect(Math.abs((await box(page, "calc-result")).height - h1)).toBeLessThan(1);
    await setPrice(page, "0");
    expect(Math.abs((await box(page, "calc-result")).height - h1)).toBeLessThan(1);
  });
});

test.describe("새 /calc — 수입물가와 환율 · 과세환율 (작업 0221)", () => {

  test("카운트업 끝 글자 = 지금 글 (움직임 켜짐) @wide", async ({ page }) => {
    await page.goto("/calc");
    const counts = tid(page, "import-price-section").locator('[data-testid="import-kpi"] [data-testid="count-up"]');
    if ((await counts.count()) === 0) test.skip(true, "수입물가 자료 없음");
    await counts.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(1700);
    for (let i = 0; i < (await counts.count()); i++) expect(await counts.nth(i).evaluate((e) => e.textContent)).toBe(await counts.nth(i).getAttribute("data-final"));
  });

  test("이번 주 과세환율 — 관세청 값은 글자판 · 은행 값 · 차이 · 2주 미만이면 지금 안내 @wide @smoke", async ({ page }) => {
    await page.goto("/calc");
    const sec = tid(page, "customs-section");
    await expect(sec).toContainText("이번 주 과세환율");
    if ((await sec.getByText("준비 중").count()) > 0) return;
    const board = sec.getByTestId("customs-board").getByTestId("flap-board");
    await expect(board).toHaveAttribute("role", "img");
    const label = (await board.getAttribute("aria-label")) ?? "";
    expect(label).toMatch(/관세청 과세환율 [\d,.]+원/);
    expect(((await board.textContent()) ?? "").replace(/\s+/g, "")).toBe(label.replace(/^.*과세환율\s*/, "").replace(/원$/, ""));
    await expect(sec).toContainText("관세청");
    await expect(sec).toContainText(/은행/);
  });
});
