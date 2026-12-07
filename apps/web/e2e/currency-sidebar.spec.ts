// 작업 0356 — 통화 상세 "다른 나라 통화 보기" 버튼 + 오른쪽 사이드바(휴대폰은 아래 시트) (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 요구: 모션 A(버튼이 늘어나 사이드바) + 스크롤 1(열린 동안 뒤 화면 잠금) — 움직임의 모양(0.7초 · 곡선 · 국기 날아감)은 @design 이라 여기서 보지 않음
//
// builder 가 다는 표시 (data-testid) — 통화 상세(/currencies/CODE)
//   converter-card         "실제로 바꿀 때" 바깥 카드(버튼 양끝 · 둥글기의 기준 · 안쪽 흰 면 converter 가 아님)
//   currency-more          열기 버튼 · button · aria-expanded · 글 안에 제목 "다른 나라 통화 보기" · 아래 줄 · 국기 · 끝 ›
//                          (자바스크립트가 없으면 a[href="/currencies"] 링크 — 통화 목록 페이지로 이동 · 작업 0365)
//   currency-more-sub      버튼 아래 줄 ("22개 통화" / "고른 통화 · 일본 엔 100 846.76원")
//   currency-more-flag     버튼 안 국기 하나하나 · data-currency="JPY"
//   currency-sidebar       role="dialog" 상자(이름 있음 · 제목 "다른 나라 통화") — 열린 동안만 화면에 있음(닫히면 숨김 또는 없음)
//   currency-backdrop      뒤를 덮는 어두운 막(누르면 닫힘)
//   currency-sidebar-close ✕ 닫기 버튼(접근 이름 "닫기")
//   currency-side-date     기준 날짜 YYYY-MM-DD · currency-side-hint "90일 최고보다 많이 내린 순서 · 누르면 그 통화로 바뀝니다"
//   currency-side-list     스크롤되는 목록 상자 (overscroll-behavior: contain)
//   currency-side-row      줄 하나 = 줄 전체가 a[href="/currencies/CODE"] · 안에 currency-name · currency-rate · currency-drop(둘러보기 표와 같은 글) · 국기 · 지금 통화는 aria-current="page" + 배경 칠함
//   사이드바 안 검색 칸 = role=combobox (지금 통화 검색과 같은 동작: '도쿄' → JPY)
// 작업 0365: 통화 상세에는 둘러보기 표가 없음 · 사이드바 목록 줄은 닫혀 있어도 서버 첫 그림 HTML 에 있음 · 자료 · 순서의 기준은 /currencies 목록 페이지의 표
import { type Locator, type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const more = (page: Page) => tid(page, "currency-more");
const side = (page: Page) => tid(page, "currency-sidebar");
const sideRows = (page: Page) => side(page).locator('[data-testid="currency-side-row"]');
const tableRows = (page: Page) => tid(page, "currency-list").locator('li[data-testid="currency-row"]');
const codeOf = (href: string | null) => (href ?? "").replace(/\/+$/, "").split("/").pop() ?? "";
const tableCodes = async (page: Page) => (await tableRows(page).locator("a[href^='/currencies/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")))).map(codeOf);
const sideCodes = async (page: Page) => (await sideRows(page).evaluateAll((rs) => rs.map((r) => (r.matches("a") ? r : r.querySelector("a"))?.getAttribute("href") ?? ""))).map(codeOf);
// 줄 하나 → "이름|환율|90일 최고보다" 글
const pick = (rows: Locator) => rows.evaluateAll((rs) => rs.map((r) => [r.querySelector('[data-testid="currency-name"]')?.textContent?.trim(), r.querySelector('[data-testid="currency-rate"]')?.textContent?.trim(), r.querySelector('[data-testid="currency-drop"]')?.textContent?.trim()].join("|")));
const flagCodes = async (page: Page) => more(page).locator('[data-testid="currency-more-flag"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-currency")));

/** 열기: 하이드레이션 전 클릭이 사라질 수 있어 사이드바가 보일 때까지 다시 누름 */
async function open(page: Page, o: { keepScroll?: boolean } = {}) {
  await expect(more(page)).toBeVisible();
  await expect(async () => {
    // keepScroll: Playwright 의 마우스 클릭은 누르기 전에 페이지를 먼저 움직이므로(확인함: pointerdown 때 이미 scrollY 가 달라져 있음) 스크롤 검사는 DOM 클릭으로 엶
    if ((await more(page).getAttribute("aria-expanded")) !== "true") await (o.keepScroll ? more(page).evaluate((el) => (el as HTMLElement).click()) : more(page).click());
    await expect(side(page)).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 10_000 });
  await expect(more(page)).toHaveAttribute("aria-expanded", "true");
}
const still = async (page: Page) => {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
};
const closed = async (page: Page) => {
  await expect(side(page)).toBeHidden();
  await expect(more(page)).toHaveAttribute("aria-expanded", "false");
};

test.describe("버튼 (작업 0356 · 10c-cta)", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // 위치 · 크기는 움직임이 끝난 모양으로 잼
    await page.goto("/currencies/USD");
    await still(page);
  });

  test("기본 국기 = 목록 앞 네 통화(사이드바 목록 앞 네 줄과 같은 순서) @wide", async ({ page }) => {
    expect(await flagCodes(page)).toEqual((await sideCodes(page)).slice(0, 4));
  });
});

test.describe("목록 (작업 0356)", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/currencies/USD");
    await still(page);
    await open(page);
  });

  test("자료 · 순서 = /currencies 목록 페이지의 표와 같음(통화 · 오늘 환율 · 90일 최고보다 글) @wide", async ({ page }) => {
    await page.goto("/currencies");
    await still(page);
    const tableCodesNow = await tableCodes(page);
    const tablePicked = await pick(tableRows(page));
    await page.goto("/currencies/USD");
    await still(page);
    await open(page);
    expect(await sideCodes(page)).toEqual(tableCodesNow);
    expect(await pick(sideRows(page))).toEqual(tablePicked);
  });
});

test.describe("스크롤 1 — 키보드 · 터치로도 뒤 화면이 안 움직임 (작업 0356)", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/currencies/USD");
    await still(page);
    await page.evaluate(() => window.scrollTo(0, 240));
  });

  test("사이드바 안(목록 밖)에 포커스가 있을 때 스페이스 · 화살표 · PageDown · End 를 눌러도 페이지 scrollY 그대로", async ({ page }) => {
    const y0 = await page.evaluate(() => window.scrollY);
    await open(page, { keepScroll: true });
    await tid(page, "currency-side-hint").click();
    for (const key of ["Space", "ArrowDown", "PageDown", "End", "ArrowUp", "PageUp"]) {
      await page.keyboard.press(key);
      await page.waitForTimeout(80);
      expect(await page.evaluate(() => window.scrollY), `${key} 뒤 페이지 위치`).toBe(y0);
    }
    await page.keyboard.press("Escape");
    await closed(page);
    expect(await page.evaluate(() => window.scrollY), "닫으면 원래 위치").toBe(y0);
  });
});

test.describe("움직임 줄이기 · 움직임 있음 (작업 0356)", () => {
  test("움직임 줄이기: 누르자마자 최종 크기로 열림(진행 중인 움직임 없음)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/currencies/USD");
    await still(page);
    await open(page);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Number.POSITIVE_INFINITY && Number(a.effect.getComputedTiming().duration) > 1 && a.playState === "running").length); // 움직임 줄이기가 거는 0.01ms 즉시 전환은 움직임으로 세지 않음
    expect(running, "진행 중인 움직임(1ms 넘는 것)").toBe(0);
    expect(Number(await side(page).evaluate((el) => getComputedStyle(el).opacity))).toBe(1);
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden({ timeout: 300 });
  });

  test("움직임 있음: 열린 뒤 2초 안에 목록이 보이고 닫으면 2초 안에 사라짐 (모양은 @design)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/currencies/USD");
    await still(page);
    await open(page);
    await expect(sideRows(page).first()).toBeVisible({ timeout: 2000 });
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden({ timeout: 2000 });
    await expect(more(page)).toHaveAttribute("aria-expanded", "false");
    await expect(more(page)).toBeFocused();
  });
});
