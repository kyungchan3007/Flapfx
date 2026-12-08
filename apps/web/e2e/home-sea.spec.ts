// 작업 0436 — 12월 동남아 두 장: C 엽서 묶음 · A 출발 안내판 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   값은 빌드 때 받은 것 — 숫자는 고정하지 않고 모양만 · 받지 않는 통화(다낭 VND · 세부 PHP)는 "—" + 낭독 "값 없음"
//   0437: 21곳 검색 · 넷째 칸 "12월 항공권" · 없는 값 "—" + 안내 한 줄 · 문구 두 곳
//   builder 표시: sea-card · sea-search · sea-go · sea-sub · sea-chip(data-city) · sea-facts · sea-postcard(data-city · data-front) · sea-announce · sea-board · sea-board-row(data-code) · sea-rate
import { type Locator, type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const IN = "2026-12-10T12:00:00+09:00";
const CODES = ["BKK", "DAD", "DPS", "KUL", "CEB", "SIN"];
const chip = (page: Page, city: string) => page.locator(`[data-testid="sea-chip"][data-city="${city}"]`);
const front = (page: Page) => page.locator('[data-testid="sea-postcard"][data-front="true"]');

const open = async (page: Page, id: "card" | "board" = "card", reduced = false) => {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date(IN) });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(`[data-testid="hero-tab"][data-slide="${id}"]`).click();
  await page.waitForTimeout(600);
};
/** 이름 · 값이 낭독기에 한 번만 읽히는지 볼 때 — aria-hidden 을 뺀 글 */
const spoken = (loc: Locator) =>
  loc.evaluate((el) => {
    const c = el.cloneNode(true) as HTMLElement;
    c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
    return (c.textContent ?? "").replace(/\s+/g, " ").trim();
  });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
});

test.describe("C 엽서 장 — 왼쪽 문구 · 입력 · 칩 · 숫자 칸", () => {

  test("받지 않는 통화(다낭) — 환율 자리에 숫자를 지어내지 않음 @wide", async ({ page }) => {
    await open(page);
    await chip(page, "다낭").click();
    await expect(tid(page, "sea-fact-rate")).not.toHaveText(/\d/);
    await expect(front(page)).toHaveAttribute("data-city", "다낭", { timeout: 4_000 });
    await expect(front(page)).toContainText("—");
    expect(await spoken(front(page))).toContain("값 없음");
  });

  test("움직임 줄이기 — 칩을 누르면 바로(0.15초 안) 그 엽서가 앞 · 저절로 넘어가지 않음 @wide", async ({ page }) => {
    await open(page, "card", true);
    await chip(page, "세부").click();
    await expect(front(page)).toHaveAttribute("data-city", "세부", { timeout: 150 });
    await page.waitForTimeout(4_500);
    await expect(front(page)).toHaveAttribute("data-city", "세부");
  });
});
const facts = (page: Page) => tid(page, "sea-facts");
const note = (page: Page) => tid(page, "sea-facts-note");

test.describe("0437 — 동남아 도시 전부 검색", () => {

  test("넷째 칸 — 방콕: 이름 · 값(만원 + 출발일) 한 묶음, 값이 없으면 '—' + 안내 (지어내지 않음) @wide", async ({ page }) => {
    await open(page);
    await chip(page, "방콕").click();
    const cell = tid(page, "sea-fact-fare");
    await expect(cell).toBeVisible();
    await expect(facts(page)).toContainText("12월 항공권");
    const text = await spoken(cell);
    if (/\d/.test((await cell.textContent()) ?? "") && !text.includes("값 없음")) expect(text).toMatch(/^12월 항공권 \d+(\.\d)?만원, 12월 \d{1,2}일 출발$/);
    else await expect(note(page)).toContainText("항공권 가격이 확인되지 않습니다.");
  });
});

test.describe("A 안내판 장", () => {

  test("받지 않는 통화(다낭 · 세부) '—' + '값 없음' · 물가는 숫자 또는 값 없음 @wide", async ({ page }) => {
    await open(page, "board");
    for (const code of ["DAD", "CEB"]) {
      const row = page.locator(`[data-testid="sea-board-row"][data-code="${code}"]`);
      const rate = row.locator('[data-testid="sea-rate"]').first();
      await expect(rate).toContainText("—");
      await expect(rate).toContainText("값 없음");
      await expect(rate).not.toContainText(/\d/);
    }
    for (const code of CODES) await expect(page.locator(`[data-testid="sea-board-row"][data-code="${code}"]`)).toContainText(/\d|값 없음/);
  });
});
const WIDE_FONT = `*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}`;

test.describe("높이 상한 · 넘침", () => {
  // 작업 0506: 270 은 작업 전 높이 기준값이 없어 상한을 정하지 않고, 글 · 조작이 장 안에 드는지(좌우 · 아래)를 봄
  for (const wide of [false, true]) {
    test(`270px 두 장 — 글 · 조작이 장 밖으로 나가지 않음${wide ? " (넓은 글꼴)" : ""}`, async ({ page }) => {
      await open(page, "card", true);
      if (wide) await page.addStyleTag({ content: WIDE_FONT });
      for (const id of ["card", "board"] as const) {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.locator(`[data-testid="hero-tab"][data-slide="${id}"]`).click();
        await page.setViewportSize({ width: 270, height: 900 });
        await expect
          .poll(() =>
            tid(page, `sea-${id}`).evaluate((el) => {
              const box = el.getBoundingClientRect();
              return [...el.querySelectorAll("h1, p, a, button, input, b, td, th, li")]
                .filter((x) => {
                  const r = x.getBoundingClientRect();
                  return r.width > 1 && x.checkVisibility() && !x.closest('[aria-hidden="true"]') && (r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1);
                })
                .map((x) => `${x.tagName} ${(x.textContent ?? "").trim().slice(0, 20)}`);
            }),
          )
          .toEqual([]);
      }
    });
  }
});
