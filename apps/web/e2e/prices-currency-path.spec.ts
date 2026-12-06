// 작업 0481 (#627) — 통화 걸러 보기를 통화별 정적 페이지로 · /prices 는 서버 그림을 그대로 이어받음
//   예전: ?currency= 를 useSearchParams 로 읽어 노선 · 세 칸 목록을 브라우저에서 통째로 다시 그림 → 교체 순간 옛 요소를 읽은 e2e 가 흔들림
//   지금: /prices/currency/<코드> 를 빌드 때 만듦 · 옛 주소 301 은 워커 단위 테스트(worker/prices-route.test.ts) — e2e 서버는 워커를 지나지 않음
import { type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const tid = (page: Page, id: string) => page.getByTestId(id);
const PARTS = ['[data-testid="route-stage"]', '[data-testid="price-bands"] section'] as const;

/** 페이지 준비 전(첫 HTML)에 잡은 노선 · 세 칸 목록 요소가 준비 뒤에도 문서에 그대로 붙어 있는지 */
async function keptAfterHydration(page: Page, path: string): Promise<Record<string, boolean>> {
  await page.goto(path, { waitUntil: "commit" });
  const handles = await Promise.all(PARTS.map((sel) => page.waitForSelector(sel, { state: "attached" })));
  await hydrated(tid(page, "price-bands"));
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  const kept: Record<string, boolean> = {};
  for (const [i, sel] of PARTS.entries()) kept[sel] = await handles[i].evaluate((el) => el.isConnected);
  return kept;
}

test.describe("여행 물가 통화별 정적 페이지 (작업 0481)", () => {
  test("/prices — 준비 전 노선 · 세 칸 목록이 준비 뒤에도 같은 요소(브라우저에서 다시 그리지 않음)", async ({ page }) => {
    await page.goto("/prices");
    test.skip((await tid(page, "price-bands").count()) === 0, "물가 자료 없음");
    for (const [sel, kept] of Object.entries(await keptAfterHydration(page, "/prices"))) expect(kept, `${sel} 가 교체됨`).toBe(true);
    await expect(tid(page, "price-filter")).toHaveCount(0);
  });

  test("/prices/currency/EUR — 유로 나라만 · 안내 · 전체 보기 · 준비 뒤에도 같은 요소", async ({ page }) => {
    await page.goto("/prices/currency/EUR");
    test.skip((await tid(page, "price-bands").count()) === 0, "물가 자료 없음");
    await expect(tid(page, "price-filter")).toContainText(/유로를 쓰는 나라 \d+곳/);
    await expect(tid(page, "price-filter").getByRole("link", { name: /전체 보기/ })).toHaveAttribute("href", "/prices");
    await expect(tid(page, "price-bands")).toContainText("프랑스");
    await expect(tid(page, "price-bands")).not.toContainText("일본");
    for (const [sel, kept] of Object.entries(await keptAfterHydration(page, "/prices/currency/EUR"))) expect(kept, `${sel} 가 교체됨`).toBe(true);
  });

  test("자바스크립트를 꺼도 /prices/currency/JPY 는 걸러진 목록 · 안내가 HTML 에 있음", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await ctx.newPage();
    await page.goto("/prices/currency/JPY");
    if ((await tid(page, "price-bands").count()) > 0) {
      await expect(tid(page, "price-filter")).toContainText("쓰는 나라 1곳");
      await expect(tid(page, "price-bands")).toContainText("일본");
      await expect(tid(page, "price-bands")).not.toContainText("태국");
    }
    await ctx.close();
  });

  test("사이트맵의 통화별 물가 주소는 모두 열리고(200) 안내가 있음 · 제목에 통화 코드", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const paths = [...xml.matchAll(/<loc>[^<]*?(\/prices\/currency\/[A-Z]{3})<\/loc>/g)].map((m) => m[1]);
    expect(paths.length, "사이트맵에 통화별 물가 주소").toBeGreaterThan(0);
    for (const p of paths) {
      const res = await request.get(p);
      expect(res.status(), p).toBe(200);
      const html = await res.text();
      expect(html, `${p} 제목`).toContain(`(${p.slice(-3)}) 쓰는 나라 물가`);
      if (html.includes('data-testid="price-bands"')) expect(html, `${p} 안내`).toContain('data-testid="price-filter"');
    }
  });

  test("없는 통화는 404 · 나라 페이지(/prices/JPN)는 그대로", async ({ page }) => {
    expect((await page.goto("/prices/currency/ZZZ"))?.status()).toBe(404);
    const country = await page.goto("/prices/JPN");
    expect(country?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText("일본");
  });
});
