// 작업 0494 — 통화 검색창 고정(휴대폰 · 넓은 화면) · 결과 목록 · 높이 바뀜 없음 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   시안: .tmp/sticky-mock/s-390-cur-mk-scroll.png · s-1440-cur-mk-scroll.png · s-1024-cur-mk-scroll.png
//   /currencies 와 /currencies/[code] 가 같은 틀(browse-layout)이라 둘 다 같은 규칙
//   DOM 계약(builder)
//     [data-testid=currency-search-bar]  검색창을 감싸는 붙는 칸 · position: sticky · top = 메뉴 띠 높이(--hav-nav-h)
//       data-stuck="true"  메뉴 띠 바로 아래에 붙은 동안(스크롤 뒤) · 아니면 "false"
//       붙은 동안만: 불투명 바탕 · 아래 선(border-bottom) · 옅은 그림자(box-shadow) · 붙지 않은 동안은 그림자 없음
//       안에 기존 [data-testid=currency-search](입력 · 결과 목록 listbox) · 넓은 화면은 검색칸 폭(lg 이상 320px) · 자리 그대로
//     칩 줄 [data-testid=currency-chips] 는 붙지 않음(스크롤하면 올라가 사라짐)
//     결과 목록 [role=listbox] — 붙은 검색창 아래로 열림 · 화면 안(아래 "오늘 환율" 띠 [data-testid=rate-ticker][data-variant=fixed] 위까지) · 길면 목록 안에서 스크롤(overflow-y auto) · 휴대폰 자판이 올라와 보이는 높이(visualViewport)가 줄어도 그 안
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const PATHS = ["/currencies/JPY", "/currencies"];
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;
const open = async (page: Page, path: string, reduce = true) => {
  if (reduce) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await expect(tid(page, "currency-search")).toBeVisible();
};
/** 메뉴 띠 높이(px) — --hav-nav-h 를 실제 길이로 */
const navH = (page: Page) =>
  page.evaluate(() => {
    const d = document.createElement("i");
    d.style.cssText = "position:absolute;visibility:hidden;height:var(--hav-nav-h)";
    document.body.append(d);
    const h = d.getBoundingClientRect().height;
    d.remove();
    return h;
  });
const scrollTo = async (page: Page, y: number) => {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(350);
};
const bar = (page: Page) => tid(page, "currency-search-bar");
const maxScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

for (const path of PATHS) {
  test.describe(`검색창 고정 — ${path}`, () => {
    test("스크롤 뒤 메뉴 띠 바로 아래에 붙음 · data-stuck · 붙기 전에는 아님", async ({ page }) => {
      await open(page, path);
      await expect(bar(page)).toHaveAttribute("data-stuck", "false");
      expect(await bar(page).evaluate((e) => getComputedStyle(e).position)).toBe("sticky");
      const h = await navH(page);
      const total = await maxScroll(page);
      test.skip(total < 700, "스크롤할 길이가 모자람");
      for (const y of [500, Math.min(total, 1200)]) {
        await scrollTo(page, y);
        const top = (await bar(page).boundingBox())!.y;
        expect(Math.abs(top - h), `스크롤 ${y} 에서 메뉴 띠 아래(${h})`).toBeLessThanOrEqual(1.5);
        await expect(bar(page)).toHaveAttribute("data-stuck", "true");
        const hit = await page.evaluate(() => { const i = document.querySelector('[data-testid="currency-search"] input')!.getBoundingClientRect(); const el = document.elementFromPoint(i.left + i.width / 2, i.top + i.height / 2); return !!el?.closest('[data-testid="currency-search"]'); });
        expect(hit, "검색 입력이 다른 것에 가려짐").toBe(true);
      }
      await scrollTo(page, 0);
      await expect(bar(page)).toHaveAttribute("data-stuck", "false");
    });

    test("붙은 동안만 바탕 · 아래 선 · 옅은 그림자 · 붙기 전에는 그림자 없음", async ({ page }) => {
      await open(page, path);
      test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
      const style = () => bar(page).evaluate((e) => { const s = getComputedStyle(e); return { bg: s.backgroundColor, bb: parseFloat(s.borderBottomWidth), sh: s.boxShadow }; });
      const before = await style();
      expect(before.sh, "붙기 전 그림자").toBe("none");
      await scrollTo(page, 600);
      const after = await style();
      expect(after.bb, "붙은 뒤 아래 선").toBeGreaterThan(0);
      expect(after.sh, "붙은 뒤 그림자").not.toBe("none");
      const alpha = (c: string) => Number((c.match(/rgba?\(.*?,.*?,.*?(?:,\s*([\d.]+))?\)/)?.[1] ?? 1));
      expect(alpha(after.bg), "붙은 뒤 바탕이 비쳐 보임").toBeGreaterThanOrEqual(0.95);
    });

    test("칩 줄은 붙지 않음 — 스크롤하면 올라가 메뉴 띠 아래에 남지 않음", async ({ page }) => {
      await open(page, path);
      test.skip((await tid(page, "currency-chips").count()) === 0 || (await maxScroll(page)) < 700, "칩 줄 없음 · 스크롤할 길이가 모자람");
      const h = await navH(page);
      await scrollTo(page, 700);
      const b = await tid(page, "currency-chips").boundingBox();
      expect(b!.y + b!.height, "칩 줄이 올라감").toBeLessThanOrEqual(h + 1);
      expect(await tid(page, "currency-chips").evaluate((e) => getComputedStyle(e).position)).not.toMatch(/sticky|fixed/);
    });

    test("붙어도 아래 요소 자리가 바뀌지 않음 — 본문 위치 · 칩 줄 높이 같음 (페이지 좌표)", async ({ page }) => {
      await open(page, path);
      test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
      const pos = () => page.evaluate(() => { const y = window.scrollY; const r = (id: string) => document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect(); const m = r("currency-detail") ?? r("currency-table"); const s = r("currency-search")!; return { main: m ? m.top + y : 0, chipsH: r("currency-chips")?.height ?? 0, searchH: s.height, searchW: s.width, doc: document.documentElement.scrollHeight }; });
      const a = await pos();
      await scrollTo(page, 800);
      const b = await pos();
      expect(Math.abs(b.main - a.main), "본문 자리").toBeLessThanOrEqual(1);
      expect(Math.abs(b.chipsH - a.chipsH), "칩 줄 높이").toBeLessThanOrEqual(1);
      expect(Math.abs(b.searchH - a.searchH), "검색창 높이").toBeLessThanOrEqual(1);
      expect(Math.abs(b.searchW - a.searchW), "검색창 폭").toBeLessThanOrEqual(1);
      expect(Math.abs(b.doc - a.doc), "문서 높이").toBeLessThanOrEqual(1);
    });

    test("넓은 화면(lg 이상)은 검색칸 폭 320 · 왼쪽 자리 그대로 — 붙기 전 · 후", async ({ page }) => {
      await open(page, path);
      test.skip((page.viewportSize()?.width ?? 0) < 1024 || (await maxScroll(page)) < 700, "넓은 화면 · 스크롤할 길이");
      const w0 = (await tid(page, "currency-search").boundingBox())!;
      expect(Math.round(w0.width)).toBe(320);
      await scrollTo(page, 700);
      const w1 = (await tid(page, "currency-search").boundingBox())!;
      expect(Math.round(w1.width)).toBe(320);
      expect(Math.abs(w1.x - w0.x), "왼쪽 자리").toBeLessThanOrEqual(1);
    });
  });
}

test.describe("검색 결과 목록 — 붙은 검색창 아래 · 화면 안 · 띠와 겹침 없음", () => {
  const search = async (page: Page, q: string) => {
    const input = tid(page, "currency-search").locator("input");
    await input.fill(q);
    await expect(page.getByRole("listbox", { name: "통화 제안" })).toBeVisible();
  };
  const list = (page: Page) => page.getByRole("listbox", { name: "통화 제안" });

  test("붙은 뒤 입력하면 목록이 검색창 바로 아래로 열리고 화면 안", async ({ page }) => {
    await open(page, "/currencies/JPY");
    test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
    await scrollTo(page, 700);
    await search(page, "달");
    const s = (await tid(page, "currency-search").locator("input").boundingBox())!; // 입력칸 기준(붙는 칸의 아래 여백 안에서 열려도 됨)
    const l = (await list(page).boundingBox())!;
    const vh = page.viewportSize()!.height;
    expect(l.y, "목록이 입력칸 아래").toBeGreaterThanOrEqual(s.y + s.height - 0.5);
    expect(l.y + l.height, "목록 아래가 화면 안").toBeLessThanOrEqual(vh + 0.5);
    expect(l.x).toBeGreaterThanOrEqual(-0.5);
    expect(l.x + l.width).toBeLessThanOrEqual(page.viewportSize()!.width + 0.5);
  });

  test("화면이 낮아(자판이 올라온 높이) 목록이 길면 목록 안에서 스크롤 · 아래 환율 띠와 겹치지 않음", async ({ page }) => {
    await page.setViewportSize({ width: isPhone(page) ? 390 : 1280, height: 420 });
    await open(page, "/currencies/JPY");
    test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
    await scrollTo(page, 700);
    await search(page, "a");
    const l = (await list(page).boundingBox())!;
    const t = tid(page, "rate-ticker").and(page.locator('[data-variant="fixed"]'));
    const tb = (await t.count()) > 0 ? await t.boundingBox() : null;
    const vh = 420;
    expect(l.y + l.height, "목록 아래가 화면 안").toBeLessThanOrEqual((tb?.y ?? vh) + 0.5);
    if (tb) expect(l.y + l.height, "아래 환율 띠와 겹침").toBeLessThanOrEqual(tb.y + 0.5);
    const ov = await list(page).evaluate((e) => ({ oy: getComputedStyle(e).overflowY, more: e.scrollHeight > e.clientHeight }));
    expect(ov.oy).toMatch(/auto|scroll/);
    if (ov.more) {
      await list(page).evaluate((e) => (e.scrollTop = 40));
      expect(await list(page).evaluate((e) => e.scrollTop), "목록이 안에서 스크롤됨").toBeGreaterThan(0);
    }
  });

  test("visualViewport 가 줄어도(자판) 목록이 보이는 높이 안", async ({ page }) => {
    test.skip(!isPhone(page), "휴대폰만");
    await open(page, "/currencies/JPY");
    test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
    await scrollTo(page, 700);
    await search(page, "a");
    // 자판이 올라온 것처럼 보이는 높이만 줄임(창 높이를 줄여 resize · visualViewport 변화를 일으킴)
    await page.setViewportSize({ width: 412, height: 460 });
    await page.waitForTimeout(400);
    const l = (await list(page).boundingBox())!;
    const vv = await page.evaluate(() => window.visualViewport?.height ?? window.innerHeight);
    expect(l.y + l.height, "목록 아래가 보이는 높이 안").toBeLessThanOrEqual(vv + 0.5);
  });

  test("고르면 그 통화로 이동 (붙은 검색창에서도 동작) @critical", async ({ page }) => {
    await open(page, "/currencies/JPY");
    test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
    await scrollTo(page, 700);
    await search(page, "USD");
    await list(page).getByRole("option").first().click();
    await expect(page).toHaveURL(/\/currencies\/[A-Z]{3}\/?$/, { timeout: 8000 });
  });
});

test.describe("배치 — 검색창 · 칩 줄이 지금 운영과 같은 자리 · 키보드 순서 검색 → 칩 → 본문", () => {
  for (const w of [1024, 1440]) {
    test(`폭 ${w} — 검색칸 왼쪽 · 칩 줄 오른쪽 같은 줄 · 겹침 없음 · 문서 순서`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await open(page, "/currencies/JPY");
      const s = (await tid(page, "currency-search").boundingBox())!;
      const c = (await tid(page, "currency-chips").locator("ul").boundingBox())!;
      const first = (await tid(page, "chip").first().boundingBox())!;
      const midS = s.y + s.height / 2;
      const midC = first.y + first.height / 2;
      expect(Math.abs(midS - midC), "검색칸과 칩이 같은 줄(세로 가운데 차이)").toBeLessThanOrEqual(8);
      expect(first.x, "칩이 검색칸 오른쪽").toBeGreaterThanOrEqual(s.x + s.width - 0.5);
      const overlap = s.x < c.x + c.width && c.x < s.x + s.width && s.y < c.y + c.height && c.y < s.y + s.height;
      expect(overlap, "검색칸 · 칩 줄 겹침").toBe(false);
      expect(Math.round(s.width)).toBe(320);
      const detail = (await tid(page, "currency-detail").boundingBox())!;
      expect(Math.max(s.y + s.height, first.y + first.height), "본문이 둘 아래").toBeLessThanOrEqual(detail.y + 0.5);
      const order = await page.evaluate(() => {
        const q = (x: string) => document.querySelector(x)!;
        const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        return [before(q('[data-testid="currency-search"]'), q('[data-testid="chip"]')), before(q('[data-testid="chip"]'), q("main#main"))];
      });
      expect(order).toEqual([true, true]);
    });
  }

  test("키보드 순서 — 검색 입력에서 Tab → 칩 → (칩들) → 본문 쪽", async ({ page }) => {
    await open(page, "/currencies/JPY");
    await tid(page, "currency-search").locator("input").focus();
    await page.keyboard.press("Tab");
    const inChips = await page.evaluate(() => !!document.activeElement?.closest('[data-testid="currency-chips"]'));
    expect(inChips, "검색 다음 초점이 칩 줄").toBe(true);
  });

  test("폭 639 이하(휴대폰 · 좁은 화면) — 검색칸 아래 칩 줄 · 겹침 없음", async ({ page }) => {
    for (const w of [320, 390, 639]) {
      await page.setViewportSize({ width: w, height: 800 });
      await open(page, "/currencies/JPY");
      const s = (await tid(page, "currency-search").boundingBox())!;
      const c = (await tid(page, "currency-chips").boundingBox())!;
      expect(c.y, `폭 ${w} 칩 줄이 검색칸 아래`).toBeGreaterThanOrEqual(s.y + s.height - 0.5);
    }
  });
});

test.describe("접근성 · 움직임", () => {
  test("붙은 동안 키보드로 입력 · 결과 이동이 됨 — Tab 으로 검색창에 닿고 입력 초점이 보임", async ({ page }) => {
    await open(page, "/currencies/JPY");
    test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
    await scrollTo(page, 700);
    const input = tid(page, "currency-search").locator("input");
    await input.focus();
    const r = await input.boundingBox();
    expect(r!.y, "붙은 입력칸이 화면 안").toBeGreaterThanOrEqual(0);
    await page.keyboard.type("USD");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/currencies\/[A-Z]{3}\/?$/, { timeout: 8000 });
  });

  test("검색 영역은 role=search · 이름 있음 · 안에 입력칸(통화 검색) (작업 0494) @wide", async ({ page }) => {
    await open(page, "/currencies/JPY");
    const region = page.getByRole("search");
    await expect(region).toHaveCount(1);
    await expect(region).toHaveAccessibleName(/검색/);
    await expect(region.getByRole("combobox", { name: "통화 검색" })).toHaveCount(1);
    await expect(tid(page, "currency-search")).toHaveAttribute("role", "search");
  });

  test("움직임 줄이기 — 붙을 때 전환 움직임 없음", async ({ page }) => {
    await open(page, "/currencies/JPY", true);
    const d = await bar(page).evaluate((e) => parseFloat(getComputedStyle(e).transitionDuration) || 0);
    expect(d, "전환 시간(움직임 줄이기 전체 규칙의 0.00001초까지 허용)").toBeLessThanOrEqual(0.001);
  });

  test("붙은 검색창 글자 대비 4.5:1 — 입력 글 · 안내 글 (바탕 위)", async ({ page }) => {
    await open(page, "/currencies/JPY");
    test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
    await scrollTo(page, 700);
    const ratio = await bar(page).evaluate((b) => {
      const lum = (c: number[]) => { const f = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const parse = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
      const bgOf = (el: Element) => { for (let e: Element | null = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.95) return c; } return [255, 255, 255]; };
      const input = b.querySelector("input")!;
      const fg = parse(getComputedStyle(input).color), bg = bgOf(input);
      const [x, y] = [lum(fg), lum(bg)];
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  for (const w of [320, 390, 640, 1280]) { // 작업 0505: 경계 폭만
    test(`폭 ${w} — 붙은 뒤에도 가로 넘침 없음 · 검색창이 화면 가로 안`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await open(page, "/currencies/JPY");
      test.skip((await maxScroll(page)) < 700, "스크롤할 길이가 모자람");
      await scrollTo(page, 700);
      const b = (await bar(page).boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(-0.5);
      expect(b.x + b.width).toBeLessThanOrEqual(w + 0.5);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
});
