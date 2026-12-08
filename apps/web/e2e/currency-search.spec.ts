// 작업 0192 — /currencies 통화 검색 · 자동완성 e2e (넓은 화면 · 휴대폰) · 테스트 먼저 (구현 전에는 FAIL 이 정상)
// 사용자 결정: 통화 검색 기능 · 자동완성 추가
//
// builder 가 맞출 화면 약속 (WAI-ARIA combobox · listbox · aria-activedescendant)
//   [data-testid="currency-search"]   검색창 전체 (입력 · 제안 목록 · 결과 없음 문구를 모두 안에 둠) · /currencies 와 /currencies/CODE 왼쪽 영역에 보임
//   role=combobox  입력칸 — aria-autocomplete="list" · aria-expanded(닫힘 "false" · 제안이 열리면 "true") · aria-controls=listbox 의 id(작업 0462: 닫혀도 같은 id · 닫힌 목록은 숨김) · aria-activedescendant=활성 option 의 id(활성 줄이 없으면 속성 없음)
//   role=listbox   제안 목록 (작업 0462: 늘 있고 제안이 없으면 숨김) · 안의 role=option 은 최대 8줄 · 활성 줄은 aria-selected="true"
//   option 글     "JPY 엔화 · 일본 도쿄" 처럼 코드 · 통화 이름 · 맞은 나라 · 도시가 보임
//   화살표 아래 → 다음 제안 활성 · 엔터 → router.push(`/currencies/CODE`) · 마우스 클릭 · 휴대폰 터치로 고르면 같은 곳으로 · Esc → 제안 닫힘
//   결과 없음     "찾는 통화가 없습니다" + 고를 수 있는 통화 수(왼쪽 통화 목록 링크 수와 같은 값) — [data-testid="currency-search"] 안 글에 숫자로
import { type Locator, type Page, expect, test } from "@playwright/test";

const box = (page: Page) => page.getByTestId("currency-search");
const input = (page: Page) => box(page).getByRole("combobox");
const options = (page: Page) => box(page).getByRole("option");

/** 하이드레이션 전 입력이 사라질 수 있어, 제안(또는 기대하는 화면)이 보일 때까지 다시 입력 */
async function type(page: Page, text: string, ready: (page: Page) => Locator = (p) => options(p).first()): Promise<void> {
  await expect(input(page)).toBeVisible();
  await expect(async () => {
    await input(page).fill(text);
    await expect(ready(page)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });
}

const isPhone = () => test.info().project.name === "휴대폰";

test.describe("통화 검색 — 콤보박스", () => {

  test("화살표 아래 + 엔터 → /currencies/JPY · 활성 줄은 aria-activedescendant · aria-selected @wide", async ({ page }) => {
    await page.goto("/currencies");
    await type(page, "도쿄");
    const c = input(page);
    await c.press("ArrowDown");
    const active = await c.getAttribute("aria-activedescendant");
    expect(active).toBeTruthy();
    const opt = page.locator(`[id="${active}"]`);
    await expect(opt).toHaveAttribute("role", "option");
    await expect(opt).toHaveAttribute("aria-selected", "true");
    await expect(opt).toContainText("JPY");
    await c.press("Enter");
    await page.waitForURL(/\/currencies\/JPY\/?$/);
  });

  test("'zzzz' → '찾는 통화가 없습니다' + 고를 수 있는 통화 수(목록 링크 수와 같음) · 제안 줄은 없음 @wide @critical", async ({ page }) => {
    await page.goto("/currencies");
    const linkCount = await page.getByRole("navigation", { name: "통화 목록" }).getByRole("link").count();
    expect(linkCount).toBeGreaterThan(0);
    await type(page, "zzzz", (p) => box(p).getByText("찾는 통화가 없습니다"));
    await expect(options(page)).toHaveCount(0);
    const text = (await box(page).innerText()).replace(/,/g, "");
    expect(text.match(/\d+/g) ?? []).toContain(String(linkCount)); // 숫자를 코드에 고정하지 않고 실제 목록과 맞춤
    expect(new URL(page.url()).pathname).toBe("/currencies");
  });

  test("'달러' 입력 → 제안을 마우스로 누르면(휴대폰은 터치) 그 통화 상세로 감 @critical", async ({ page }) => {
    await page.goto("/currencies");
    await type(page, "달러");
    expect(await options(page).count()).toBeGreaterThan(1); // 달러를 쓰는 통화가 여럿
    const usd = options(page).filter({ hasText: "USD" });
    await expect(usd).toHaveCount(1);
    if (isPhone()) await usd.tap();
    else await usd.click();
    await page.waitForURL(/\/currencies\/USD\/?$/);
  });
});
