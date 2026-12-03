// 작업 0441 — 좁은 폭에서 hero 입력칸 안내 글이 잘리지 않음 (엽서 장 · 기본 hero)
//   안내 글(placeholder)은 input.scrollWidth 에 안 잡혀 → 같은 글꼴의 글 폭을 재서 입력칸 안쪽 폭과 비교
import { type Locator, type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

const CASES = [
  { name: "엽서 장", testid: "sea-search", full: "어디로 가세요? 동남아 도시", short: "동남아 도시 검색" },
  { name: "기본 hero", testid: "hero-search", full: "어디로 가세요? 도시 · 나라", short: "도시 · 나라 검색" },
];
/** 지금 안내 글 폭 − 입력칸 안쪽 폭 (양수 = 잘림) */
const over = (input: Locator) =>
  input.evaluate((el: HTMLInputElement) => {
    const s = getComputedStyle(el);
    const span = document.createElement("span");
    span.textContent = el.placeholder;
    Object.assign(span.style, { position: "absolute", visibility: "hidden", whiteSpace: "pre", font: s.font, letterSpacing: s.letterSpacing });
    document.body.append(span);
    const w = span.getBoundingClientRect().width;
    span.remove();
    return w - (el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight));
  });

for (const c of CASES) {
  test.describe(c.name, () => {
    const open = async (page: Page, width: number) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
      if (c.testid === "hero-search") await forceDefaultHero(page);
      else await page.clock.install({ time: new Date("2026-12-10T12:00:00+09:00") });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      if (c.testid === "sea-search") await page.locator('[data-testid="hero-tab"][data-slide="card"]').click();
      const input = page.locator(`[data-testid="${c.testid}"]`);
      await expect(input).toBeVisible();
      return input;
    };

    for (const width of [320, 340, 360, 375, 390, 400]) {
      test(`${width}px — 안내 글이 한 줄에 다 보임 · 낭독 이름은 원래 글 · 글자 12px 이상`, async ({ page }) => {
        const input = await open(page, width);
        await expect.poll(() => over(input)).toBeLessThanOrEqual(0);
        expect([c.full, c.short]).toContain(await input.getAttribute("placeholder"));
        await expect(input).toHaveAttribute("aria-label", c.full);
        expect(await input.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(12);
      });
    }

    test("넓은 폭은 원래 글 · 폭을 좁혔다 넓히면(회전) 다시 정함 · 같은 폭에서 높이 그대로", async ({ page }) => {
      const input = await open(page, 1280);
      await expect(input).toHaveAttribute("placeholder", c.full);
      await page.setViewportSize({ width: 320, height: 800 });
      await expect(input).toHaveAttribute("placeholder", c.short);
      const form = () => input.evaluate((e) => [e.getBoundingClientRect().height, e.closest("form")!.getBoundingClientRect().height]);
      const short = await form();
      await input.evaluate((e: HTMLInputElement, full) => (e.placeholder = full), c.full);
      expect(await form()).toEqual(short);
      await page.setViewportSize({ width: 1280, height: 800 });
      await expect(input).toHaveAttribute("placeholder", c.full);
    });
  });
}
