// 작업 0208 (#247) — 직구 계산 디자인 검사 지적: 휴대폰 결과 요약 줄 · 결과 카드 아래 빈칸 없음 · 한도 안/밖 줄 위치 같음 · 과세환율 칸 짧게 · 수입물가 그래프 높이
import { type Locator, type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const box = async (loc: Locator) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("화면에 없음");
  return b;
};
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;
const setPrice = async (page: Page, v: string) => {
  await page.locator("#price").fill(v);
  await expect(page.locator("#price")).toHaveValue(v);
};

test.describe("직구 계산 디자인 (작업 0208)", () => {

  test("결과 카드 안 줄 위치 — 200 → 201 로 바꿔도 같은 자리 · 아래 칸 위치도 같음", async ({ page }) => {
    await page.goto("/calc");
    const card = tid(page, "calc-result");
    const rows = card.locator("dl > div");
    const spots = async () => {
      const top = (await box(card)).y;
      const n = await rows.count();
      const ys: number[] = [];
      for (let i = 0; i < n; i++) ys.push(Math.round((await box(rows.nth(i))).y - top));
      return { n, ys, below: Math.round((await box(tid(page, "import-price-section"))).y - top) };
    };
    await setPrice(page, "200");
    await expect(card).toContainText("면세 한도");
    const inside = await spots();
    await setPrice(page, "201");
    await expect(card).toContainText("세금 붙음");
    const outside = await spots();
    expect(inside.n).toBe(6);
    expect(outside.n).toBe(inside.n);
    expect(outside.ys).toEqual(inside.ys);
    expect(Math.abs(outside.below - inside.below)).toBeLessThanOrEqual(1);
  });

  test("휴대폰 — 결과 카드 아래에 빈칸이 남지 않음 (마지막 글 아래 여백은 카드 안쪽 여백 정도) @design", async ({ page }) => {
    test.skip(!isPhone(page), "휴대폰 전용");
    await page.goto("/calc");
    const card = await box(tid(page, "calc-result"));
    const note = await box(tid(page, "calc-result").getByText("예상 금액입니다 · 세금은 통관 때 확정"));
    // 작업 0464(29e02f03 · 사용자 결정 A안): 높이가 금액에 따라 변하지 않게 최소 높이를 올려(409~414폭 596 → 616px) 기본 상태 빈칸이 늘어남 · 412폭 실측 81px → 한도 84
    expect(card.y + card.height - (note.y + note.height)).toBeLessThanOrEqual(84); // 카드 최소 높이가 글보다 클 수 있어 안쪽 여백(24px) + 여분 한 줄(48px)까지 — 크기 안정(0208)으로 최소 높이는 '적용 환율' 글이 두 줄인 때 기준이라 실제 자료(한 줄)에서는 64px (운영 /calc 412폭 실측 64.2 · 작업 0226 gate 실패 확인)
  });
});
