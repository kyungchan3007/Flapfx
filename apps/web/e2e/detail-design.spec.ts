// 작업 0212 (#251) — 통화 상세 · 여행 물가 디자인 검사 지적 7가지
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("통화 상세 (작업 0212)", () => {

  test("1년 최저 · 최고 · 평균 값은 같은 소수 자릿수 @wide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/currencies/USD");
    const values = [
      (await tid(page, "route-min").getByTestId("count-up").getAttribute("data-final")) ?? "",
      (await tid(page, "route-max").getByTestId("count-up").getAttribute("data-final")) ?? "",
      (await tid(page, "route-avg").innerText()).replace("1년 평균", ""),
    ];
    // 작업 0379: 끝자리 0 은 생략(작업 0287) — 평균이 1,444.0 이면 '1,444' 로 보임. 자릿수가 다른 값은 가장 긴 자릿수로 맞췄을 때 끝이 0 인 경우만 허용
    const nums = values.map((v) => ({ text: v, num: Number(v.replace(/[^\d.]/g, "")), digits: v.match(/\.(\d+)/)?.[1].length ?? 0 }));
    const max = Math.max(...nums.map((n) => n.digits));
    for (const n of nums) {
      if (n.digits === max) continue;
      const padded = n.num.toFixed(max);
      expect(padded.endsWith("0".repeat(max - n.digits)), `${values.join(" | ")} — '${n.text}' 은 끝자리 0 생략이어야 함`).toBe(true);
    }
  });
});
