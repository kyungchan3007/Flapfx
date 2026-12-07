// 작업 0355 — /prices/[code] 아래 "다른 나라 물가도 보기" 테두리 버튼 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요구: /prices/[code] 아래 '여행 물가 전체 보기' 작은 밑줄 링크 → 테두리 버튼 '다른 나라 물가도 보기 · 39개 나라 ›'. 나라 수는 실제 목록 개수로. 링크 위치는 그대로.
//         통화 상세 위쪽 이 통화 쓰는 나라 물가 보기 링크는 그대로 둔다.
//   builder 가 다는 표시: data-testid="more-countries" (테두리 버튼 · 링크 → /prices)
//   정렬(왼쪽 칸 맞춤)은 위치 변경이라 새 테스트 없음(작업 종류 ②)
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("나라 페이지 아래 테두리 버튼 (작업 0355 · 시안 10-A)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/prices/JPN");
  });

  test("테두리 버튼 모양 — 테두리가 있고 누르는 자리 높이 44px 이상 (작업 0268)", async ({ page }) => {
    const btn = tid(page, "more-countries");
    await btn.scrollIntoViewIfNeeded();
    const m = await btn.evaluate((el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return { top: parseFloat(s.borderTopWidth), color: s.borderTopColor, style: s.borderTopStyle, h: r.height }; });
    expect(m.style).toBe("solid");
    expect(m.top).toBeGreaterThanOrEqual(1);
    expect(m.color).not.toBe("rgba(0, 0, 0, 0)");
    expect(m.h).toBeGreaterThanOrEqual(44);
  });

  test("가로 넘침 없음", async ({ page }) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
});
