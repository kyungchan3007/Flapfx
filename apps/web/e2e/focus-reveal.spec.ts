// 작업 0442 — 나타나는 모션이 있는 줄 · 칸이 투명한 채 Tab 초점을 받지 않음 · 마우스 화면의 모션 · 높이는 그대로
import { type Page, expect, test } from "@playwright/test";

declare global {
  interface Window {
    __seen: WeakSet<Element>;
  }
}

const PAGES = ["/", "/currencies", "/currencies/USD", "/prices", "/flights", "/calc", "/about"];

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200); // 첫 화면 로드 모션(hero hp-rise · 0.7초)은 이 작업 대상(화면에 들어올 때) 밖
};
/** Tab 으로 한 바퀴 — 초점이 간 순간 조상까지 곱한 투명도가 1 이 아닌 것 */
const walk = async (page: Page) => {
  await page.evaluate(() => (window.__seen = new WeakSet<Element>()));
  const faded: string[] = [];
  for (let i = 0; i < 220; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body) return { end: false, faded: null };
      if (window.__seen.has(e)) return { end: true, faded: null };
      window.__seen.add(e);
      if (e.matches('input[type="radio"], input[type="checkbox"]') && getComputedStyle(e).opacity === "0") return { end: false, faded: null }; // 일부러 감춘 입력(라벨이 보임)
      let o = 1;
      for (let a: Element | null = e; a; a = a.parentElement) o *= Number(getComputedStyle(a).opacity);
      return { end: false, faded: o < 0.99 ? `${e.dataset.testid ?? e.tagName} "${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 30)}" ${o.toFixed(2)}` : null };
    });
    if (f.end) break;
    if (f.faded) faded.push(f.faded);
  }
  return faded;
};

for (const path of PAGES) {
  test(`${path} — Tab 으로 간 곳은 모두 보임(투명도 1)`, async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, path);
    expect(await walk(page)).toEqual([]);
  });
}

test("홈 도착지 줄 — 맨 위에서 Tab 만으로 모든 줄에 닿고 · 보이며 · 카드 높이 그대로", async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, "/");
  const list = page.locator('[data-testid="dest-list"]');
  const total = await list.locator("a[href]").count();
  test.skip(total === 0, "도착지 줄 링크가 없는 빌드");
  const before = (await list.boundingBox())!.height;
  const seen = new Set<number>();
  for (let i = 0; i < 120 && seen.size < total; i++) {
    await page.keyboard.press("Tab");
    const at = await list.evaluate((el) => [...el.querySelectorAll("a[href]")].indexOf(document.activeElement as HTMLAnchorElement));
    if (at < 0) continue;
    seen.add(at);
    await expect(list).toHaveAttribute("data-state", "final");
    expect(await page.evaluate(() => { let o = 1; for (let a = document.activeElement; a; a = a.parentElement) o *= Number(getComputedStyle(a).opacity); return o; })).toBe(1);
  }
  expect(seen.size).toBe(total);
  expect(Math.abs((await list.boundingBox())!.height - before)).toBeLessThanOrEqual(0.5);
});

test("마우스로 보면 나타나기 모션이 그대로 — 홈 항공료 그래프 구간", async ({ page }) => {
  await open(page, "/");
  const link = page.locator('[data-testid="year-link"]');
  test.skip((await link.count()) === 0, "항공료 그래프가 없는 빌드");
  expect(await link.evaluate((e) => e.getAnimations().length)).toBe(0);
  await link.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => link.evaluate((e) => e.getAnimations().length), { intervals: [20] }).toBeGreaterThan(0);
  await expect.poll(() => link.evaluate((e) => Number(getComputedStyle(e).opacity))).toBe(1);
});

test("홈 첫 장 — 로드 직후 초점이 간 칸은 바로 보이고 · 초점이 옮겨 간 뒤에도 앞 칸이 다시 흐려지지 않음", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  // 스크립트가 붙은 직후(로드 모션이 도는 중) 차례로 초점 — 매번 지나온 칸까지 투명도를 잼 · 붙기 전 초점은 처리 범위 밖
  await page.waitForFunction(() => { const i = document.querySelector('[data-testid="sea-search"], [data-testid="hero-search"]'); return !!i && Object.keys(i).some((k) => k.startsWith("__reactProps")); }, null, { polling: "raf" });
  expect(await page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "hp-rise" && a.playState === "running").length)).toBeGreaterThan(0);
  const log = await page.evaluate(async () => {
    const rises = [...document.querySelectorAll<HTMLElement>('[data-testid="hero-slide"][data-active="true"] .hp-rise')].filter((el) => el.querySelector("a[href],button,input"));
    const opacity = (el: Element) => {
      let o = 1;
      for (let a: Element | null = el; a; a = a.parentElement) o *= Number(getComputedStyle(a).opacity);
      return o;
    };
    const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    const bad: string[] = [];
    const visited: HTMLElement[] = [];
    for (const [i, rise] of rises.entries()) {
      const target = rise.querySelector<HTMLElement>("a[href],button,input")!;
      target.focus();
      visited.push(target);
      await frame();
      for (const [j, v] of visited.entries()) if (opacity(v) < 0.99) bad.push(`${i}번째 초점 때 ${j}번째 칸 ${opacity(v).toFixed(2)}`);
    }
    // hero 밖으로 바로 나감 — 지나온 칸이 다시 흐려지지 않아야 함
    document.querySelector<HTMLElement>("header a[href]")!.focus();
    await frame();
    for (const [j, v] of visited.entries()) if (opacity(v) < 0.99) bad.push(`hero 밖으로 나간 뒤 ${j}번째 칸 ${opacity(v).toFixed(2)}`);
    return { count: rises.length, at: Math.round(performance.now()), bad };
  });
  expect(log.count).toBeGreaterThanOrEqual(2);
  expect(log.bad).toEqual([]);
});

test("홈 첫 장 — 초점이 없으면 로드 모션은 그대로", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "hp-rise" && a.playState === "running").length);
  await expect.poll(running, { intervals: [10] }).toBeGreaterThan(0);
});
