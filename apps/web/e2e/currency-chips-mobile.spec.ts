import { type Page, expect, test } from "@playwright/test";
import { listCodes } from "./currency-list";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const KEY = "flapfx:recent-currencies";
const seed = (page: Page, list: string[]) => page.addInitScript(([k, v]) => { try { window.localStorage.setItem(k as string, v as string); } catch {} }, [KEY, JSON.stringify(list)]);

/** 목록에서 앞의 n개 통화(없으면 null) — 저장 순서로 씀 */
async function pickCodes(page: Page, n: number): Promise<string[] | null> {
  await page.goto("/currencies/JPY");
  const all = await listCodes(page);
  return all.length >= n ? all.slice(0, n) : null;
}
/** 저장을 심고 (지금 통화 = 저장의 첫 통화) 그 통화 상세를 열어 칩 줄이 준비될 때까지 기다림 */
async function openWith(page: Page, list: string[], width: number, opts: { reduce?: boolean; current?: string } = {}) {
  await seed(page, list);
  await page.setViewportSize({ width, height: 800 });
  if (opts.reduce) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`/currencies/${opts.current ?? list[0]}`);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await expect(tid(page, "currency-chips")).toBeVisible();
  await page.waitForTimeout(300);
}
const row = async (page: Page) =>
  tid(page, "currency-chips").evaluate((nav) => {
    const n = nav.getBoundingClientRect();
    const items = [...nav.querySelectorAll('[data-testid="chip"], [data-testid="chip-more"]')].filter((e) => e.getAttribute("data-leaving") !== "true").map((e) => ({ id: e.getAttribute("data-testid"), code: e.getAttribute("data-code"), r: e.getBoundingClientRect(), cur: e.getAttribute("aria-current") }));
    const ul = nav.querySelector("ul")!;
    const ox = getComputedStyle(ul).overflowX;
    return { navL: n.left, navR: n.right, navH: n.height, scrollW: ul.scrollWidth, clientW: ul.clientWidth, ox, items, doc: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });

test.describe("휴대폰 칩 줄 — 가로 스크롤 없음 · 더보기 +N", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "휴대폰만"));

  // 작업 0506: 270 에서는 두 칩이 다 들어간다고 정하지 않음 — 들어가는 만큼 · 넘침 없음 · 숨은 수만 더보기에
  test("폭 270 · 저장 2개 → 칩 줄 안에 듦 · 보이는 칩 + 숨은 수 = 2 · 숨은 칩이 없으면 더보기 없음", async ({ page }) => {
    const c = await pickCodes(page, 2);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 270);
    const r = await row(page);
    const shown = r.items.filter((i) => i.id === "chip").length;
    expect(shown).toBeGreaterThanOrEqual(1);
    expect(r.scrollW, "칩 줄 안에서 넘침").toBeLessThanOrEqual(r.clientW + 1);
    expect(r.doc, "화면 가로 넘침").toBeLessThanOrEqual(0);
    for (const i of r.items) expect(i.r.right, `${i.id} 오른쪽`).toBeLessThanOrEqual(r.navR + 0.5);
    if (shown === 2) await expect(tid(page, "chip-more")).toHaveCount(0);
    else await expect(tid(page, "chip-more")).toContainText(`더보기 +${2 - shown}`);
  });

  test("칩 줄 높이 — JS 끈 첫 그림 · 하이드레이션 뒤 · 폭 바뀐 뒤가 같음 (높이 바뀜 없음)", async ({ page, browser }) => {
    const c = await pickCodes(page, 5);
    test.skip(!c, "목록에 통화가 모자람");
    const off = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 }, baseURL: "http://127.0.0.1:4399", isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 });
    const p0 = await off.newPage();
    await p0.goto(`/currencies/${c![0]}`);
    const first = (await tid(p0, "currency-chips").boundingBox())?.height ?? 0;
    const firstMainTop = (await tid(p0, "currency-detail").boundingBox())?.y ?? 0;
    await off.close();
    await openWith(page, c!, 390);
    const after = (await tid(page, "currency-chips").boundingBox())!.height;
    const afterMainTop = (await tid(page, "currency-detail").boundingBox())!.y;
    expect(Math.abs(after - first), "칩 줄 높이").toBeLessThanOrEqual(1);
    expect(Math.abs(afterMainTop - firstMainTop), "아래 본문 자리").toBeLessThanOrEqual(1);
    for (const w of [270, 430, 390]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(250);
      expect(Math.abs((await tid(page, "currency-chips").boundingBox())!.height - first), `폭 ${w} 칩 줄 높이`).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("휴대폰 더보기 — 바텀 시트", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "휴대폰만"));

  test("움직임 줄이기 — 열자마자 최종 자리(화면 아래에 붙음)", async ({ page }) => {
    const c = await pickCodes(page, 5);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 390, { reduce: true });
    await tid(page, "chip-more").click();
    const b = await tid(page, "chip-sheet").evaluate((e) => { const r = e.getBoundingClientRect(); return { bottom: r.bottom, vh: window.innerHeight, t: getComputedStyle(e).transitionDuration + getComputedStyle(e).animationName }; });
    expect(b.bottom).toBeGreaterThanOrEqual(b.vh - 1);
    expect(b.t, "움직임이 남음").not.toMatch(/[1-9]\d*\.?\d*m?s(?!none)|0\.[1-9]/);
  });
});
