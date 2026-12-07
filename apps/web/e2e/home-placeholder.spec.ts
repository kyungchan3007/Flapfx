// 작업 0441 — hero 입력칸 안내 글: 모든 폭 고정 짧은 문구 · 잘리지 않음 (엽서 장 · 기본 hero · 사용자 결정 12-03)
//   안내 글(placeholder)은 input.scrollWidth 에 안 잡혀 → 같은 글꼴의 글 폭을 재서 입력칸 안쪽 폭과 비교
import { type Locator, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

const CASES = [
  { name: "엽서 장", testid: "sea-search", text: "동남아 도시 검색" },
  { name: "기본 hero", testid: "hero-search", text: "도시 · 나라 검색" },
];
const WIDTHS = [320, 340, 360, 375, 390, 400, 480, 640, 768, 900, 1024, 1280, 1440, 1600];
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
  test(`${c.name} — 320~1600 안내 글 · 낭독 이름이 같은 짧은 문구 · 한 줄에 다 보임 · 글자 12px 이상`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: WIDTHS[0], height: 800 });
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
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await expect(input, `${width}px`).toHaveAttribute("placeholder", c.text);
      await expect(input, `${width}px`).toHaveAttribute("aria-label", c.text);
      await expect.poll(() => over(input), { message: `${width}px 잘림` }).toBeLessThanOrEqual(0);
      expect(await input.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(12);
    }
  });

  test(`${c.name} — 스크립트가 붙기 전 첫 HTML 부터 짧은 문구(바뀌며 깜빡이지 않음) @wide`, async ({ request }) => {
    const html = await (await request.get("/")).text();
    const tag = html.match(new RegExp(`<input[^>]*data-testid="${c.testid}"[^>]*>`))?.[0] ?? "";
    expect(tag).toContain(`placeholder="${c.text}"`);
    expect(tag).toContain(`aria-label="${c.text}"`);
  });
}
