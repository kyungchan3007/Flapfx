// 작업 0494 — 통화 상세 휴대폰 칩 줄: 가로 스크롤 없음 · "더보기 +N" · 바텀 시트 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   시안: .tmp/sticky-mock/s-390-cur-mk-top.png · s-390-cur-mk-sheet.png · s-320-cur-mk-top.png · s-430-cur-mk-top.png
//   DOM 계약(builder)
//     칩 줄 nav[data-testid=currency-chips] 안 칩 a[data-testid=chip][data-code] · 더보기 button[data-testid=chip-more]
//       휴대폰(640 미만): 칩 줄에 가로 스크롤 없음(overflow-x 가 auto · scroll 아님) · 한 줄에 들어가는 칩만 + 끝에 "더보기 +N"(N = 숨은 칩 수 · 칩이 모두 들어가면 더보기 없음) · 지금 통화 칩이 늘 첫 칸
//       더보기 접근 이름 "더보기 +N · 통화 N개 더 보기"(보이는 글로 시작 · 0471) · aria-haspopup="dialog" · aria-expanded(열림)
//       넓은 화면(640 이상)은 지금 그대로: 5개 + "더보기 +N" · 누르면 상자 [data-testid=chip-box]
//     시트 [data-testid=chip-sheet] role=dialog · 이름 = 제목 · 화면 아래에서 올라옴(휴대폰만)
//       chip-sheet-title "통화 더 보기" · chip-sheet-close(이름 "닫기") · chip-sheet-note "최근 고른 통화 · 누르면 그 통화로 이동합니다"
//       chip-sheet-item[data-code] 칩 줄에 보이지 않는 통화 카드(국기 · 코드 · 이름) 2열 · 누르면 시트가 닫히고 그 통화로 이동(저장 맨 앞) · chip-sheet-all 링크 "통화 전체 목록 보기 ›" → /currencies
//       Esc · 바깥(배경) 누름 · 닫기 버튼으로 닫힘 · 초점은 시트 안에 갇힘 · 닫으면 초점이 더보기로 · 열린 동안 바탕 스크롤 잠금 · 움직임 줄이기면 처음부터 최종 자리
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";
import { listCodes } from "./currency-list";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const KEY = "flapfx:recent-currencies";
const seed = (page: Page, list: string[]) => page.addInitScript(([k, v]) => { try { window.localStorage.setItem(k as string, v as string); } catch {} }, [KEY, JSON.stringify(list)]);
const stored = (page: Page) => page.evaluate((k) => JSON.parse(window.localStorage.getItem(k) ?? "[]") as string[], KEY);
const WIDE_FONT = "* { font-family: Verdana, 'Arial Black', Georgia, sans-serif !important; letter-spacing: 0.04em !important; }";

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
const shownChips = async (page: Page) => (await row(page)).items.filter((i) => i.id === "chip");

test.describe("휴대폰 칩 줄 — 가로 스크롤 없음 · 더보기 +N", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "휴대폰만"));

  // 칩 수는 재서 들어가는 만큼(작업 0494 prd: 320 = 칩 2개 + 더보기 +3) — 숫자를 박지 않고 "넘침 없음 + 더보기 N = 숨은 수" 로 확인
  for (const w of [320, 390, 430]) {
    test(`폭 ${w} · 저장 5개 → 들어가는 만큼 칩 + 더보기 +N(N = 숨은 칩 수) · 지금 통화 첫 칸 · 가로 스크롤 없음`, async ({ page }) => {
      const c = await pickCodes(page, 5);
      test.skip(!c, "목록에 통화가 모자람");
      await openWith(page, c!, w);
      const r = await row(page);
      const chips = r.items.filter((i) => i.id === "chip");
      const shown = chips.length;
      expect(shown, "칩 1개 이상 · 5개 미만(5개가 다 들어가면 더보기 없음 · 이 폭들에서는 아님)").toBeGreaterThanOrEqual(1);
      expect(shown).toBeLessThan(5);
      expect(chips[0].code, "지금 통화가 첫 칸").toBe(c![0]);
      expect(chips[0].cur).toBe("page");
      const more = tid(page, "chip-more");
      await expect(more).toContainText(`더보기 +${5 - shown}`);
      expect(r.ox, "칩 줄 가로 스크롤").not.toMatch(/auto|scroll/);
      expect(r.scrollW, "칩 줄 안에서 넘침").toBeLessThanOrEqual(r.clientW + 1);
      expect(r.doc, "화면 가로 넘침").toBeLessThanOrEqual(0);
      for (const i of r.items) {
        expect(i.r.left, `${i.id} 왼쪽`).toBeGreaterThanOrEqual(r.navL - 0.5);
        expect(i.r.right, `${i.id} ${i.code ?? ""} 오른쪽`).toBeLessThanOrEqual(r.navR + 0.5);
      }
    });
  }

  test("칩이 모두 들어가면 더보기 없음 (숨은 칩이 없음)", async ({ page }) => {
    const c = await pickCodes(page, 2);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 320);
    expect(await shownChips(page)).toHaveLength(2);
    await expect(tid(page, "chip-more")).toHaveCount(0);
  });

  test("저장의 뒤쪽 통화 상세를 열어도 지금 통화가 첫 칸", async ({ page }) => {
    const c = await pickCodes(page, 5);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 320, { current: c![4] });
    const chips = await shownChips(page);
    expect(chips[0].code).toBe(c![4]);
    expect(chips[0].cur).toBe("page");
    // 칩 수는 재서 정함 — 숨은 칩 수 = 5 − 보이는 칩 수
    await expect(tid(page, "chip-more")).toHaveText(`더보기 +${5 - chips.length}`);
  });

  test("320 ~ 639 모든 폭 — 넘침 없음 · 보이는 칩은 폭이 줄면 줄고 · 숨은 수 + 보이는 수 = 전체", async ({ page }) => {
    const c = await pickCodes(page, 7);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 639);
    let prev = Number.POSITIVE_INFINITY;
    for (const w of [639, 560, 480, 430, 412, 390, 360, 320]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(250);
      const r = await row(page);
      const chips = r.items.filter((i) => i.id === "chip");
      expect(chips.length, `폭 ${w}`).toBeGreaterThanOrEqual(1);
      expect(chips.length, `폭 ${w} 칩 수가 폭이 줄어도 늘지 않음`).toBeLessThanOrEqual(prev);
      prev = chips.length;
      expect(r.scrollW, `폭 ${w} 칩 줄`).toBeLessThanOrEqual(r.clientW + 1);
      expect(r.doc, `폭 ${w} 가로 넘침`).toBeLessThanOrEqual(0);
      for (const i of r.items) expect(i.r.right, `폭 ${w} ${i.id}`).toBeLessThanOrEqual(r.navR + 0.5);
      const m = (await tid(page, "chip-more").count()) > 0 ? Number(((await tid(page, "chip-more").textContent()) ?? "").match(/\+(\d+)/)?.[1]) : 0;
      expect(chips.length + m, `폭 ${w} 보이는 + 숨은`).toBe(7);
    }
  });

  test("넓은 글꼴이어도 가로 스크롤 · 넘침 없음 · 지금 통화는 첫 칸", async ({ page }) => {
    const c = await pickCodes(page, 5);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 320);
    await page.addStyleTag({ content: WIDE_FONT });
    await page.waitForTimeout(500);
    const r = await row(page);
    expect(r.scrollW).toBeLessThanOrEqual(r.clientW + 1);
    expect(r.doc).toBeLessThanOrEqual(0);
    for (const i of r.items) expect(i.r.right).toBeLessThanOrEqual(r.navR + 0.5);
    expect((await shownChips(page))[0].code).toBe(c![0]);
  });

  test("접근 이름 — 더보기 +N · 통화 N개 더 보기 · aria-haspopup=dialog · aria-expanded", async ({ page }) => {
    const c = await pickCodes(page, 5);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 390);
    const more = tid(page, "chip-more");
    await expect(more).toHaveAccessibleName("더보기 +3 · 통화 3개 더 보기");
    await expect(more).toHaveAttribute("aria-haspopup", "dialog");
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await more.click();
    await expect(more).toHaveAttribute("aria-expanded", "true");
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
    for (const w of [320, 430, 390]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(250);
      expect(Math.abs((await tid(page, "currency-chips").boundingBox())!.height - first), `폭 ${w} 칩 줄 높이`).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("휴대폰 더보기 — 바텀 시트", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "휴대폰만"));
  const open = async (page: Page, n = 5, w = 390, reduce = true) => {
    const c = await pickCodes(page, n);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, w, { reduce });
    await tid(page, "chip-more").click();
    await expect(tid(page, "chip-sheet")).toBeVisible();
    return c!;
  };

  test("열림 — 대화창 · 제목 · 닫기 · 설명 · 남은 통화 카드 · 전체 목록 링크", async ({ page }) => {
    const c = await open(page);
    const sheet = tid(page, "chip-sheet");
    await expect(sheet).toHaveAttribute("role", "dialog");
    await expect(sheet).toHaveAccessibleName("통화 더 보기");
    await expect(tid(page, "chip-sheet-title")).toHaveText("통화 더 보기");
    await expect(tid(page, "chip-sheet-close")).toHaveAccessibleName("닫기");
    await expect(tid(page, "chip-sheet-note")).toHaveText("최근 고른 통화 · 누르면 그 통화로 이동합니다");
    const items = await tid(page, "chip-sheet-item").evaluateAll((els) => els.map((e) => e.getAttribute("data-code")));
    expect(items, "남은 통화 = 칩 줄에 보이지 않는 통화(저장 순서)").toEqual(c.slice(2));
    const all = tid(page, "chip-sheet-all");
    await expect(all).toHaveText(/^통화 전체 목록 보기 ›$/);
    await expect(all).toHaveAttribute("href", /\/currencies\/?$/);
  });

  test("카드 2열 · 카드마다 국기 · 코드 · 이름 · 화면 아래에 붙음", async ({ page }) => {
    await open(page);
    const info = await tid(page, "chip-sheet-item").evaluateAll((els) =>
      els.map((e) => ({ x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top), w: e.getBoundingClientRect().width, text: (e.textContent ?? "").replace(/\s+/g, " ").trim(), flag: !!e.querySelector("svg, img, [data-testid*=flag]") })),
    );
    expect(new Set(info.map((i) => i.x)).size, "2열").toBe(2);
    expect(info[0].y).toBe(info[1].y);
    expect(Math.abs(info[0].w - info[1].w)).toBeLessThanOrEqual(1);
    for (const i of info) {
      expect(i.text, "코드 · 이름(국기 대체 글이 앞에 붙을 수 있음)").toMatch(/[A-Z]{3}\s+\S/);
      expect(i.flag, "국기").toBe(true);
    }
    const b = await tid(page, "chip-sheet").boundingBox();
    expect((b?.y ?? 0) + (b?.height ?? 0), "시트가 화면 아래에 붙음").toBeGreaterThanOrEqual(799);
  });

  test("카드를 누르면 시트가 닫히고 그 통화로 이동 · 저장 맨 앞 · 스크롤 잠금 풀림", async ({ page }) => {
    const c = await open(page);
    await tid(page, "chip-sheet-item").first().click();
    await expect(page).toHaveURL(new RegExp(`/currencies/${c[2]}/?$`), { timeout: 8000 });
    await expect(tid(page, "chip-sheet")).toBeHidden();
    expect((await stored(page))[0]).toBe(c[2]);
    expect(await page.evaluate(() => [document.body, document.documentElement].some((e) => getComputedStyle(e).overflow === "hidden")), "스크롤 잠금이 남음").toBe(false);
  });

  test("전체 목록 링크 → /currencies", async ({ page }) => {
    await open(page);
    await tid(page, "chip-sheet-all").click();
    await expect(page).toHaveURL(/\/currencies\/?$/, { timeout: 8000 });
  });

  for (const how of ["Esc", "바깥 누름", "닫기 버튼"] as const) {
    test(`${how} 으로 닫힘 · 초점이 더보기로`, async ({ page }) => {
      await open(page);
      if (how === "Esc") await page.keyboard.press("Escape");
      else if (how === "바깥 누름") await page.mouse.click(195, 40);
      else await tid(page, "chip-sheet-close").click();
      await expect(tid(page, "chip-sheet")).toBeHidden();
      await expect(tid(page, "chip-more")).toBeFocused();
      await expect(tid(page, "chip-more")).toHaveAttribute("aria-expanded", "false");
    });
  }

  test("초점 가둠 — Tab · Shift+Tab 을 여러 번 눌러도 시트 안", async ({ page }) => {
    await open(page);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press(i % 4 === 3 ? "Shift+Tab" : "Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="chip-sheet"]')), `${i + 1}번째 키`).toBe(true);
    }
  });

  test("열린 동안 바탕 스크롤 잠금", async ({ page }) => {
    await open(page);
    // 잠금은 스타일이 아니라 굴림 · 터치 · 키를 막는 방식(use-scroll-lock) — 행동으로 확인
    const y0 = await page.evaluate(() => window.scrollY);
    await page.mouse.move(195, 100);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY), "바탕이 스크롤됨").toBe(y0);
  });

  test("키보드로 열고 닫기 — 더보기에 초점 + Enter → 열림 · Esc → 닫힘 · 초점 복귀", async ({ page }) => {
    const c = await pickCodes(page, 5);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 390, { reduce: true });
    await tid(page, "chip-more").focus();
    await page.keyboard.press("Enter");
    await expect(tid(page, "chip-sheet")).toBeVisible();
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="chip-sheet"]')), "열리면 초점이 시트 안으로").toBe(true);
    await page.keyboard.press("Escape");
    await expect(tid(page, "chip-sheet")).toBeHidden();
    await expect(tid(page, "chip-more")).toBeFocused();
  });

  test("움직임 줄이기 — 열자마자 최종 자리(화면 아래에 붙음)", async ({ page }) => {
    const c = await pickCodes(page, 5);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 390, { reduce: true });
    await tid(page, "chip-more").click();
    const b = await tid(page, "chip-sheet").evaluate((e) => { const r = e.getBoundingClientRect(); return { bottom: r.bottom, vh: window.innerHeight, t: getComputedStyle(e).transitionDuration + getComputedStyle(e).animationName }; });
    expect(b.bottom).toBeGreaterThanOrEqual(b.vh - 1);
    expect(b.t, "움직임이 남음").not.toMatch(/[1-9]\d*\.?\d*m?s(?!none)|0\.[1-9]/);
  });

  test("글자 대비 4.5:1 — 제목 · 설명 · 카드 · 링크 (axe color-contrast)", async ({ page }) => {
    await open(page);
    const r = await new AxeBuilder({ page }).include('[data-testid="chip-sheet"]').withRules(["color-contrast", "aria-dialog-name", "label-content-name-mismatch"]).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html.slice(0, 100)}`))).toEqual([]);
  });

  test("320 폭에서도 시트 카드 · 링크가 가로로 넘치지 않음", async ({ page }) => {
    await open(page, 5, 320);
    const o = await tid(page, "chip-sheet").evaluate((s) => { const b = s.getBoundingClientRect(); return [...s.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < b.left - 1 || r.right > b.right + 1); }).length; });
    expect(o).toBe(0);
  });
});

test.describe("넓은 화면 — 칩 줄 · 더보기 상자 지금 그대로", () => {
  test.beforeEach(({ isMobile }) => test.skip(isMobile, "넓은 화면만"));
  test("5개 + 더보기 +N · 누르면 상자(시트 아님)", async ({ page }) => {
    const c = await pickCodes(page, 7);
    test.skip(!c, "목록에 통화가 모자람");
    await openWith(page, c!, 1280);
    expect(await shownChips(page)).toHaveLength(5);
    const more = tid(page, "chip-more");
    await expect(more).toContainText("더보기 +2");
    await expect(more).toHaveAccessibleName(/^더보기 \+2/);
    await more.click();
    await expect(tid(page, "chip-box")).toBeVisible();
    await expect(tid(page, "chip-sheet")).toHaveCount(0);
  });
  // 작업 0494: 넓은 화면도 칩 수 = min(5, 재서 들어가는 수) — 1024 이상은 5개 · 640 근처는 들어가는 만큼 · 넘침 없음 · 상자(시트 아님)
  for (const [w, font] of [[640, false], [768, false], [1024, false], [640, true], [768, true]] as const) {
    test(`넓은 화면 폭 ${w}${font ? " · 넓은 글꼴" : ""} — 칩 수 = min(5, 들어가는 만큼) · 넘침 없음 · 더보기 N = 숨은 수 · 상자 · 시트 없음`, async ({ page }) => {
      const c = await pickCodes(page, 7);
      test.skip(!c, "목록에 통화가 모자람");
      await openWith(page, c!, w);
      if (font) {
        await page.addStyleTag({ content: WIDE_FONT });
        await page.waitForTimeout(500);
      }
      const r = await row(page);
      const shown = r.items.filter((i) => i.id === "chip").length;
      expect(shown, "칩 1개 이상 · 5개 이하").toBeGreaterThanOrEqual(1);
      expect(shown).toBeLessThanOrEqual(5);
      if (w >= 1024 && !font) expect(shown, "1024 이상은 5개").toBe(5);
      expect(r.scrollW, "칩 줄 가로 스크롤").toBeLessThanOrEqual(r.clientW + 1);
      expect(r.doc, "화면 가로 넘침").toBeLessThanOrEqual(0);
      for (const i of r.items) expect(i.r.right, `${i.id} ${i.code ?? ""} 오른쪽`).toBeLessThanOrEqual(r.navR + 0.5);
      await expect(tid(page, "chip-more")).toHaveText(`더보기 +${7 - shown}`);
      await tid(page, "chip-more").click();
      await expect(tid(page, "chip-box")).toBeVisible();
      await expect(tid(page, "chip-sheet")).toHaveCount(0);
    });
  }
});
