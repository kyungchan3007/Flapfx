// 작업 0432 (#551 접근성 1차) — 자동 점검(axe) 위반 수정 확인 · 테스트 먼저
//   링크 이름: 홈 통화 줄 링크가 카드가 접힌(알약 · data-state="pill") 동안에도 접근 이름을 가짐 (끝 상태 값으로 aria-label · 낭독기에 이름 없는 링크가 없어야 함)
//   구역: 통화 페이지 국기 칩 줄(data-testid="currency-jump")이 navigation "통화 고르기" 안 · 검색은 그 앞에 붙는 칸(작업 0494: 메뉴 띠 아래 고정 · 틀 맨 위) 으로 나옴
//   대비(--hav-pass-muted · --hav-pass-mine)는 packages/ui/src/lib/color/contrast.test.ts · 물가 노선 투명도는 보이는 값이라 새 테스트 없음(#348 ①)
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("홈 통화 줄 링크 이름 (작업 0432)", () => {
  test.beforeEach(async ({ page }) => {
    await forceDefaultHero(page);
  });

  test("카드가 접힌(pill) 동안에도 줄 링크마다 접근 이름이 있고 도시 · 금액이 들어 있음 @wide", async ({ page }) => {
    await page.goto("/");
    const list = tid(page, "dest-list");
    await expect(list).toHaveAttribute("data-state", "pill"); // 서버 첫 그림부터 접힘 (펼치기는 카드 윗부분이 들어올 때)
    const links = list.locator("a");
    const n = await links.count();
    test.skip(n === 0, "줄이 없는 환경(빌드 시점 값 없음)");
    for (let i = 0; i < n; i++) {
      const link = links.nth(i);
      const row = link.locator('[data-testid="dest-row"]');
      const city = ((await row.locator('[data-testid="dest-city"]').textContent()) ?? "").trim();
      const rate = await row.locator('[data-testid="dest-rate"]').getAttribute("data-final"); // 값이 없으면 줄에 금액이 없음(null)
      await expect(link, `${i + 1}번째 줄 링크 이름`).toHaveAccessibleName(/\S/);
      const name = await link.evaluate((el) => el.getAttribute("aria-label") ?? "");
      expect(name.trim().length, `${i + 1}번째 줄 aria-label`).toBeGreaterThan(0);
      expect(name, "도시").toContain(city);
      if (rate) expect(name, "금액").toContain(rate);
      expect(name, "값이 없는 부분을 지어내지 않음").not.toMatch(/null|undefined|NaN/);
    }
  });

  test("펼친(final) 뒤에도 같은 이름 — 낭독기가 보는 끝 상태 값으로 고정 @wide", async ({ page }) => {
    await page.goto("/");
    const list = tid(page, "dest-list");
    await expect(list).toHaveAttribute("data-state", "pill");
    const links = list.locator("a");
    const n = await links.count();
    test.skip(n === 0, "줄이 없는 환경(빌드 시점 값 없음)");
    const pillNames = await links.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    await list.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    await expect(list).toHaveAttribute("data-state", "final", { timeout: 8000 });
    const finalNames = await links.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    expect(finalNames).toEqual(pillNames);
    expect(finalNames.every((s) => (s ?? "").trim().length > 0)).toBe(true);
  });
});

test.describe("통화 페이지 검색 · 칩 줄 구역 (작업 0432)", () => {
  for (const path of ["/currencies", "/currencies/USD"]) {
    test(`${path} — 국기 칩이 navigation "통화 고르기" 안 · 검색은 그 앞(문서 순서 검색 → 칩 → 본문) · 본문(main) 위치는 그대로 @wide`, async ({ page }) => {
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "통화 고르기" });
      await expect(nav).toHaveCount(1);
      // 작업 0494: 검색은 붙는 칸(currency-search-bar)으로 nav 앞에 나옴 — 키보드 순서 검색 → 칩 → 본문
      await expect(page.locator('[data-testid="currency-search"]')).toHaveCount(1);
      await expect(nav.locator('[data-testid="currency-search"]')).toHaveCount(0);
      const order = await page.evaluate(() => {
        const q = (s: string) => document.querySelector(s)!;
        const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        return { searchBeforeNav: before(q('[data-testid="currency-search"]'), q('[data-testid="currency-jump"]')), navBeforeMain: before(q('[data-testid="currency-jump"]'), q("main#main")) };
      });
      expect(order, "문서(키보드) 순서").toEqual({ searchBeforeNav: true, navBeforeMain: true });
      await expect(nav.locator('[data-testid="currency-chips"]')).toHaveCount(1);
      await expect(nav.locator('[data-testid="currency-chips"] a').first()).toBeVisible();
      // 같은 묶음 그대로(testid · 한 요소)
      expect(await nav.evaluate((el) => el.getAttribute("data-testid"))).toBe("currency-jump");
      // main#main 은 하나 · 본문 바로가기 대상 그대로
      await expect(page.locator("main#main")).toHaveCount(1);
    });
  }
});
