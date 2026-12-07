// 작업 0199 (#234) — 나라 국기는 SVG 그림 · 이모지 국기 글자(윈도우에서 "JP" 로 보임)가 없고 · 휴대폰 폭에서 겹치지 않음
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const REGIONAL = /[\u{1F1E6}-\u{1F1FF}]/u;
const noEmojiFlag = async (page: Page) => expect(REGIONAL.test(await page.locator("body").innerText())).toBe(false);

test.describe("나라 국기 (작업 0199)", () => {

  test("통화 상세 — 제목 옆 svg 국기 · 유로는 EU @wide", async ({ page }) => {
    await page.goto("/currencies/JPY");
    await expect(tid(page, "currency-detail").locator("svg[role='img']").first()).toBeVisible();
    await expect(tid(page, "currency-detail").locator("title", { hasText: "국기" }).first()).toBeAttached();
    await noEmojiFlag(page);
    await page.goto("/currencies/EUR");
    await expect(tid(page, "currency-detail").locator("svg").first()).toBeVisible();
  });
});
