// 작업 0385 · 0436 — 첫 페이지 hero 캐러셀 e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   0436: 장 세 장 card(12월 동남아 엽서) → board(동남아 안내판) → sea(여행 타이밍) · 각 7초 · 2026-12-31 23:59 KST 까지 · 뒤에는 sea 한 장
//   APG 캐러셀: region + group · 멈춤/재생 단추 · 숨은 장 inert · 점 단추 aria-current · 자동 넘김 중 aria-live=off
//   builder 표시: hero-carousel(data-auto) · hero-slide(data-slide · data-active) · hero-tabs · hero-tab(data-slide) · hero-prev · hero-next · hero-play · hero-live · hero-progress
//   두 동남아 장의 내용은 home-sea.spec.ts
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const IN = "2026-12-10T12:00:00+09:00";
const IDS = ["card", "board", "sea"] as const;
type Id = (typeof IDS)[number];

const slide = (page: Page, id: Id) => page.locator(`[data-testid="hero-slide"][data-slide="${id}"]`);
const tab = (page: Page, id: Id) => page.locator(`[data-testid="hero-tab"][data-slide="${id}"]`);

const open = async (page: Page, now = IN, reduced = false) => {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date(now) });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
};
const wideOnly = () => test.skip(({ viewport }) => (viewport?.width ?? 0) < 700, "시간을 기다리는 검사는 넓은 화면 프로젝트에서만");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
});

test.describe("숨은 장 — inert · Tab 이 닿지 않음", () => {

  for (const id of IDS) {
    test(`${id} 장 — Tab 80번에 숨은 장 안의 요소 초점 0`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await open(page);
      await tab(page, id).click();
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      const bad: string[] = [];
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press("Tab");
        const hidden = await page.evaluate(() => {
          const s = document.activeElement?.closest('[data-testid="hero-slide"]');
          return s && s.getAttribute("data-active") !== "true" ? `${s.getAttribute("data-slide")}: ${document.activeElement?.textContent?.trim().slice(0, 20)}` : null;
        });
        if (hidden) bad.push(hidden);
      }
      expect(bad).toEqual([]);
    });
  }
});

test.describe("자동 넘김 7초 · 알림 · 멈춤 조건", () => {
  wideOnly();

  test("7초마다 card → board → sea · 자동 중 aria-live=off · 단추로 넘기면 polite @wide", async ({ page }) => {
    test.setTimeout(60_000);
    await open(page);
    await expect(tid(page, "hero-live")).toHaveAttribute("aria-live", "off");
    await expect(slide(page, "board")).toHaveAttribute("data-active", "true", { timeout: 10_000 });
    await expect(tid(page, "hero-live")).toHaveAttribute("aria-live", "off");
    const t = Date.now();
    await expect(slide(page, "sea")).toHaveAttribute("data-active", "true", { timeout: 10_000 });
    expect(Date.now() - t).toBeGreaterThan(5_500);
    await tid(page, "hero-next").click();
    await expect(tid(page, "hero-live")).toHaveAttribute("aria-live", "polite");
  });
});
