// 작업 0219 — 새 디자인 통화 상세 (시안 A) · 테스트 먼저
//   표시: data-testid="currency-jump"(칩 줄 nav · 작업 0494: 검색은 그 앞 붙는 칸 currency-search-bar 로 나뉨) · "currency-search" · "currency-chips"(칩 줄 nav · 링크마다 국기 · aria-current) · "currency-detail"(본문) · "big-rate"(큰 환율 h1 · data-final)
//        "route-card"(1년 최저 · 최고 · 평균 한 카드) · "route-plane"(오늘 점 · data-position) · "route-min" · "route-max"(카운트업) · "route-avg"
//        "converter"(탑승권) · "converter-board"(결과 글자판) · "year-flow"(1년 흐름 구간) · "currency-side-list"(사이드바의 다른 통화 목록 · 작업 0365: 맨 아래 표는 통화 상세에서 빠짐)
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("새 통화 상세 — 위쪽 · 머리 (작업 0219)", () => {

  test("검색 — combobox · 후보 listbox · 키보드로 골라 이동 @wide", async ({ page }) => {
    await page.goto("/currencies/USD");
    const input = tid(page, "currency-search").getByRole("combobox", { name: "통화 검색" });
    await input.fill("엔");
    await expect(tid(page, "currency-search").getByRole("listbox")).toBeVisible();
    await expect(tid(page, "currency-search").getByRole("option").first()).toContainText("JPY");
    await input.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-activedescendant", /.+/);
    await input.press("Enter");
    await expect(page).toHaveURL(/\/currencies\/JPY\/?$/);
  });
});
