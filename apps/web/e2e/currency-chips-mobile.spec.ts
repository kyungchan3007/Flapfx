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

test.describe("휴대폰 칩 줄 — 가로 스크롤 없음 · 더보기 +N", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "휴대폰만"));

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
