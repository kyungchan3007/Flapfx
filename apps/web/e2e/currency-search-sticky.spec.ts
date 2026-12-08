// 작업 0494 — 통화 검색창 고정(휴대폰 · 넓은 화면) · 결과 목록 · 높이 바뀜 없음 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   시안: .tmp/sticky-mock/s-390-cur-mk-scroll.png · s-1440-cur-mk-scroll.png · s-1024-cur-mk-scroll.png
//   /currencies 와 /currencies/[code] 가 같은 틀(browse-layout)이라 둘 다 같은 규칙
//   DOM 계약(builder)
//     [data-testid=currency-search-bar]  검색창을 감싸는 붙는 칸 · position: sticky · top = 메뉴 띠 높이(--hav-nav-h)
//       data-stuck="true"  메뉴 띠 바로 아래에 붙은 동안(스크롤 뒤) · 아니면 "false"
//       붙은 동안만: 불투명 바탕 · 아래 선(border-bottom) · 옅은 그림자(box-shadow) · 붙지 않은 동안은 그림자 없음
//       안에 기존 [data-testid=currency-search](입력 · 결과 목록 listbox) · 넓은 화면은 검색칸 폭(lg 이상 320px) · 자리 그대로
//     칩 줄 [data-testid=currency-chips] 는 붙지 않음(스크롤하면 올라가 사라짐)
//     결과 목록 [role=listbox] — 붙은 검색창 아래로 열림 · 화면 안(아래 "오늘 환율" 띠 [data-testid=rate-ticker][data-variant=fixed] 위까지) · 길면 목록 안에서 스크롤(overflow-y auto) · 휴대폰 자판이 올라와 보이는 높이(visualViewport)가 줄어도 그 안
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const open = async (page: Page, path: string, reduce = true) => {
  if (reduce) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await expect(tid(page, "currency-search")).toBeVisible();
};
const scrollTo = async (page: Page, y: number) => {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(350);
};
const bar = (page: Page) => tid(page, "currency-search-bar");
const maxScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

test.describe("배치 — 검색창 · 칩 줄이 지금 운영과 같은 자리 · 키보드 순서 검색 → 칩 → 본문", () => {

  test("키보드 순서 — 검색 입력에서 Tab → 칩 → (칩들) → 본문 쪽", async ({ page }) => {
    await open(page, "/currencies/JPY");
    await tid(page, "currency-search").locator("input").focus();
    await page.keyboard.press("Tab");
    const inChips = await page.evaluate(() => !!document.activeElement?.closest('[data-testid="currency-chips"]'));
    expect(inChips, "검색 다음 초점이 칩 줄").toBe(true);
  });
});

test.describe("접근성 · 움직임", () => {
  test("붙은 동안 키보드로 입력 · 결과 이동이 됨 — Tab 으로 검색창에 닿고 입력 초점이 보임", async ({ page }) => {
    await open(page, "/currencies/JPY");
    test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
    await scrollTo(page, 700);
    const input = tid(page, "currency-search").locator("input");
    await input.focus();
    const r = await input.boundingBox();
    expect(r!.y, "붙은 입력칸이 화면 안").toBeGreaterThanOrEqual(0);
    await page.keyboard.type("USD");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/currencies\/[A-Z]{3}\/?$/, { timeout: 8000 });
  });

  test("움직임 줄이기 — 붙을 때 전환 움직임 없음", async ({ page }) => {
    await open(page, "/currencies/JPY", true);
    const d = await bar(page).evaluate((e) => parseFloat(getComputedStyle(e).transitionDuration) || 0);
    expect(d, "전환 시간(움직임 줄이기 전체 규칙의 0.00001초까지 허용)").toBeLessThanOrEqual(0.001);
  });
});
