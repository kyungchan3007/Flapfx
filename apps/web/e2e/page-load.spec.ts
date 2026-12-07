// 작업 0507 — 핵심 흐름의 "본다"(페이지가 뜨고 숫자 · 내용이 나옴) · /about · /design 은 뜨는지만
import { expect, test } from "@playwright/test";

test("/ — 도착지 줄이 나오고 숫자가 있음 @wide @critical", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("dest-row").first()).toContainText(/\d/);
});

test("/currencies — 통화 목록 줄이 나오고 환율 숫자가 있음 @wide @critical", async ({ page }) => {
  await page.goto("/currencies");
  const items = page.getByRole("navigation", { name: "통화 목록" }).locator("li");
  await expect(items.first()).toContainText(/\d/);
  expect(await items.count()).toBeGreaterThan(3);
});

test("/currencies/USD — 큰 환율 숫자가 나옴 @wide @critical", async ({ page }) => {
  await page.goto("/currencies/USD");
  await expect(page.getByTestId("big-rate")).toContainText(/\d[\d,.]*/);
});

test("/prices/JPN — 나라 물가 문장이 나옴 @wide @critical", async ({ page }) => {
  await page.goto("/prices/JPN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/일본.*(\d+%|비슷)/);
});

test("/calc — 계산 결과에 원화 금액이 나옴 @wide @critical", async ({ page }) => {
  await page.goto("/calc");
  await expect(page.getByTestId("calc-result")).toContainText(/\d[\d,]*원/);
});

test("/about — 열리고(200) 큰 제목이 보임 @wide @critical", async ({ page }) => {
  expect((await page.goto("/about"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("/design — 열리고(200) 첫 구역 제목이 보임 @wide @critical", async ({ page }) => {
  expect((await page.goto("/design"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "오늘, 달러는 싼 편입니다." })).toBeVisible();
});
