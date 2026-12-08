import { type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const btn = (page: Page) => tid(page, "back-to-top"); // 반 화면 넘게 내려갈 수 있는 긴 페이지
const FRAMES = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150))));

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("flapfx:intro-off", "1");
    } catch {}
    // scrollTo 호출 기록 — 누름이 smooth 인지 확인용(테스트 자신의 이동은 scrollTop 으로 해서 기록에 안 섞임)
    const w = window as unknown as { __scrollCalls: unknown[] };
    w.__scrollCalls = [];
    const orig = window.scrollTo.bind(window);
    window.scrollTo = ((...a: unknown[]) => {
      w.__scrollCalls.push(a);
      return (orig as (...x: unknown[]) => void)(...a);
    }) as typeof window.scrollTo;
  });
});
const setY = async (page: Page, y: number) => {
  await page.evaluate((v) => {
    (document.scrollingElement ?? document.documentElement).scrollTop = v;
  }, y);
  await page.evaluate(FRAMES);
};
const vh = (page: Page) => page.evaluate(() => innerHeight);
const maxY = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const scrollYNow = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
/** 반 화면보다 충분히 아래(1.5배 또는 문서 끝 중 작은 쪽)로 내려 버튼이 보이게 함 */
async function scrollDown(page: Page) {
  const h = await vh(page);
  const max = await maxY(page);
  expect(max, "반 화면 넘게 내려갈 수 있는 페이지").toBeGreaterThan(h * 0.5 + 10);
  await setY(page, Math.min(Math.floor(h * 1.5), max));
}
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(btn(page)).toHaveCount(1);
  await hydrated(btn(page));
}
const visible = (page: Page) => expect(btn(page)).toHaveAttribute("data-visible", "true");
const hidden = (page: Page) => expect(btn(page)).toHaveAttribute("data-visible", "false");

test.describe("누름 — 맨 위로 · 움직임 줄이기 · 초점", () => {
  test("누르면 부드럽게(smooth) 맨 위로 · 끝나면 초점이 본문 시작(#main) · 스크롤은 그대로 맨 위", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    await page.evaluate(() => ((window as unknown as { __scrollCalls: unknown[] }).__scrollCalls.length = 0));
    await btn(page).click();
    const calls = await page.evaluate(() => (window as unknown as { __scrollCalls: unknown[][] }).__scrollCalls);
    expect(calls.length, "window.scrollTo 한 번").toBe(1);
    const arg = calls[0]?.[0] as { top?: number; behavior?: string } | undefined;
    expect(arg?.top, "맨 위(0)로").toBe(0);
    expect(arg?.behavior, "움직임 줄이기가 아니면 부드럽게").toBe("smooth");
    await expect.poll(() => scrollYNow(page), { message: "맨 위에 도착", timeout: 8000 }).toBe(0);
    await expect
      .poll(() => page.evaluate(() => document.activeElement === (document.querySelector("#main") ?? document.querySelector("h1"))), { message: "초점이 #main(없으면 첫 h1)" })
      .toBe(true);
    await page.evaluate(FRAMES);
    expect(await scrollYNow(page), "초점 때문에 스크롤이 다시 내려가지 않음").toBe(0);
    await hidden(page); // 맨 위에 오면 다시 숨음
  });

  test("키보드: 초점을 주고 Enter 로도 맨 위 · 초점 테두리(outline 2px 이상)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    await btn(page).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab"); // 키보드로 돌아와야 :focus-visible
    await expect(btn(page)).toBeFocused();
    const ring = await btn(page).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    expect(ring.style, "초점 테두리").not.toBe("none");
    expect(ring.width, "초점 테두리 두께").toBeGreaterThanOrEqual(2);
    await page.keyboard.press("Enter");
    await expect.poll(() => scrollYNow(page)).toBe(0);
  });
});
