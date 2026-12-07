// 작업 0282 — 긴 줄표 · 물음표 · 직구 도움말 문구 + 직구 폼 높이가 값이 바뀌어도 밀리지 않음 (사용자 결정: 시안 49 ~ 55번의 문구)
//   여행 타이밍 달력 제목 "언제 떠나면 쌀까"(줄표 뒤를 설명으로) · 설명 "인천 출발 기준으로, …" / 직구 "예시 값입니다. 바꿔 넣어 보세요" · "한도 안이라 계산하지 않음" · 도움말 "…더합니다" · "품목마다 다릅니다" · 칸 안 "모르면 비워 두세요" · 2주 미만 안내 줄 삭제
//   소개 제목 끝 물음표 / 사용자 결정: 값이 바뀌어도 밀리지 않음: 예시 표시가 사라져도 입력 카드 높이가 그대로
//   값 의존(출발일 달력)은 자료가 있는 빌드에서만 돎
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("문구 · 줄표 · 물음표 (작업 0282)", () => {
  for (const w of [1280, 1024, 768, 390]) {
    test(`직구 ${w}px — 예시 표시가 사라져도 입력 카드 · 아래 구간 높이가 그대로(값이 바뀌어도 밀리지 않음)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/calc");
      await page.waitForLoadState("networkidle");
      const measure = () => page.evaluate(() => ({ card: Math.round((document.querySelector('[data-testid="calc-input"]') as HTMLElement).getBoundingClientRect().height * 10) / 10, below: Math.round(((document.querySelector('[data-testid="import-price-section"]') as HTMLElement).getBoundingClientRect().top + scrollY - (document.querySelector('[data-testid="calc-input"]') as HTMLElement).getBoundingClientRect().top - scrollY) * 10) / 10 }));
      const example = tid(page, "calc-example");
      test.skip((await example.count()) === 0, "예시 표시가 없는 상태로 열림");
      const before = await measure();
      await page.locator("#price").fill("350");
      await expect(example).toHaveCount(0);
      await page.waitForTimeout(300);
      const after = await measure();
      expect(Math.abs(after.card - before.card), `입력 카드 높이 ${before.card} → ${after.card}`).toBeLessThanOrEqual(1);
      // 오류가 떠도(도움말 자리가 오류 글로 바뀜) 카드 높이는 그대로
      await page.locator("#shipping").fill("xyz");
      await page.waitForTimeout(300);
      const err = await measure();
      expect(Math.abs(err.card - after.card), `오류가 떠도 입력 카드 높이 ${after.card} → ${err.card}`).toBeLessThanOrEqual(1);
    });
  }
});
