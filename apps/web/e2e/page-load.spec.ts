// 작업 0507 — /about · /design 은 뜨는지만 (핵심 흐름 정의)
import { expect, test } from "@playwright/test";

test("/about — 열리고(200) 큰 제목이 보임 @wide @critical", async ({ page }) => {
  expect((await page.goto("/about"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("/design — 열리고(200) 첫 구역 제목이 보임 @wide @critical", async ({ page }) => {
  expect((await page.goto("/design"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "오늘, 달러는 싼 편입니다." })).toBeVisible();
});
