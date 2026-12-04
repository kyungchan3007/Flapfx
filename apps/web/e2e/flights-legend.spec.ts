// 작업 0439 — /flights 출발일 달력: 범례 견본 · 가장 싼 날 3일 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   값은 빌드 때 받은 자료 — 숫자를 고정하지 않고 날짜 칸의 data-price 와 맞는지 봄 · 자료 없는 빌드는 "줄 없음"만 봄
//   builder 표시: airfare-top · airfare-top-chip(data-depart · aria-pressed) · airfare-legend · airfare-sample(data-kind)
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const WD = ["일", "월", "화", "수", "목", "금", "토"];
const open = async (page: Page, width = 1440) => {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/flights");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await tid(page, "airfare-section").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500); // 처음 등장 처리(띠 자리 잡기)가 끝난 뒤 누름
};
const needData = async (page: Page) => test.skip((await tid(page, "airfare-day").count()) === 0, "항공권 자료가 없는 빌드");
const days = (page: Page) => tid(page, "airfare-day").evaluateAll((els) => els.map((e) => ({ depart: e.getAttribute("data-depart")!, price: Number(e.getAttribute("data-price")), tier: e.getAttribute("data-tier") })));
const expected = async (page: Page) => (await days(page)).slice().sort((a, b) => a.price - b.price || a.depart.localeCompare(b.depart)).slice(0, 3);
const sectionH = async (page: Page) => (await tid(page, "airfare-section").boundingBox())!.height;

test("자료가 없으면 줄 · 칩 없음", async ({ page }) => {
  await open(page);
  test.skip((await tid(page, "airfare-day").count()) > 0, "자료가 있는 빌드 — 빈 목록은 단위 테스트가 봄");
  await expect(tid(page, "airfare-top")).toHaveCount(0);
  await expect(tid(page, "airfare-top-chip")).toHaveCount(0);
});

test.describe("가장 저렴한 날 3일", () => {
  test("날짜 띠 위 · 제목(받은 날 수) · 가격 낮은 순 3일 · 글과 이름", async ({ page }) => {
    await open(page);
    await needData(page);
    const all = await days(page);
    const top = await expected(page);
    await expect(tid(page, "airfare-top")).toContainText(`가장 저렴한 날 ${top.length}일`);
    await expect(tid(page, "airfare-top")).toContainText(`앞으로 ${all.length}일 중`);
    const chips = tid(page, "airfare-top-chip");
    await expect(chips).toHaveCount(top.length);
    for (const [i, t] of top.entries()) {
      const d = new Date(`${t.depart}T00:00:00Z`);
      const [m, day, wd] = [d.getUTCMonth() + 1, d.getUTCDate(), WD[d.getUTCDay()]];
      await expect(chips.nth(i)).toHaveAttribute("data-depart", t.depart);
      await expect(chips.nth(i)).toContainText(`${m}/${day}(${wd})`);
      await expect(chips.nth(i)).toContainText(`${(t.price / 10000).toFixed(1)}만`);
      await expect(chips.nth(i)).toHaveAccessibleName(`${i + 1} ${m}/${day}(${wd}) ${(t.price / 10000).toFixed(1)}만 · ${i + 1}위 ${m}월 ${day}일 출발 ${t.price.toLocaleString("ko-KR")}원`); // 작업 0471: 보이는 글로 시작
    }
    const [row, strip] = await Promise.all([tid(page, "airfare-top").boundingBox(), tid(page, "airfare-scroll").boundingBox()]);
    expect(row!.y + row!.height).toBeLessThanOrEqual(strip!.y + 1);
  });

  for (const width of [1440, 390]) {
    test(`${width}px — 누르면(Enter) 그 날이 골라지고 띠에서 보임 · 탑승권 바뀜 · 눌림 하나 · 초점 유지 · 높이 같음`, async ({ page }) => {
      await open(page, width);
      await needData(page);
      const before = await sectionH(page);
      const chips = tid(page, "airfare-top-chip");
      for (let i = (await chips.count()) - 1; i >= 0; i--) {
        const chip = chips.nth(i);
        const depart = (await chip.getAttribute("data-depart"))!;
        await chip.focus();
        await page.keyboard.press("Enter");
        const cell = page.locator(`[data-testid="airfare-day"][data-depart="${depart}"]`);
        await expect(cell).toHaveAttribute("aria-pressed", "true");
        await expect(tid(page, "airfare-dep")).toContainText(`${depart.slice(5, 7)}.${depart.slice(8, 10)}`);
        await expect(chip).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator('[data-testid="airfare-top-chip"][aria-pressed="true"]')).toHaveCount(1);
        await expect(chip).toBeFocused();
        await expect
          .poll(() => cell.evaluate((el) => { const s = el.closest('[data-testid="airfare-scroll"]')!.getBoundingClientRect(); const r = el.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1; }))
          .toBe(true);
        expect(Math.abs((await sectionH(page)) - before), `${i + 1}위 누름`).toBeLessThanOrEqual(0.5);
      }
    });
  }

  test("날짜 칸을 직접 눌러도 눌림 표시가 따라감 — 3일 밖의 날이면 눌린 칩 없음", async ({ page }) => {
    await open(page);
    await needData(page);
    const top = (await expected(page)).map((t) => t.depart);
    const other = (await days(page)).find((d) => !top.includes(d.depart));
    test.skip(!other, "3일 밖의 날이 없음");
    await page.locator(`[data-testid="airfare-day"][data-depart="${other!.depart}"]`).dispatchEvent("click");
    await expect(page.locator('[data-testid="airfare-top-chip"][aria-pressed="true"]')).toHaveCount(0);
    await page.locator(`[data-testid="airfare-day"][data-depart="${top[0]}"]`).dispatchEvent("click");
    await expect(page.locator(`[data-testid="airfare-top-chip"][data-depart="${top[0]}"]`)).toHaveAttribute("aria-pressed", "true");
  });

  test("도시를 바꾸면 그 도시의 3일 · 줄 높이와 달력 위치 그대로", async ({ page }) => {
    await open(page);
    await needData(page);
    const rowH = async () => (await tid(page, "airfare-top").boundingBox())!.height;
    const h = await rowH();
    const gap = async () => (await tid(page, "airfare-scroll").boundingBox())!.y - (await tid(page, "airfare-top").boundingBox())!.y;
    const g = await gap();
    const chips = tid(page, "airfare-chip");
    for (let i = 0; i < Math.min(5, await chips.count()); i++) {
      if (!(await chips.nth(i).isVisible())) continue;
      await chips.nth(i).click();
      await page.waitForTimeout(400);
      const top = await expected(page);
      await expect.poll(() => tid(page, "airfare-top-chip").evaluateAll((els) => els.map((e) => e.getAttribute("data-depart")))).toEqual(top.map((t) => t.depart));
      expect(Math.abs((await rowH()) - h)).toBeLessThanOrEqual(0.5);
      expect(Math.abs((await gap()) - g)).toBeLessThanOrEqual(0.5);
    }
  });

  test("320~1600 — 칩은 한 줄(넘치면 옆으로 밀기) · 글 줄바꿈 없음 · 페이지 가로 넘침 없음", async ({ page }) => {
    test.setTimeout(90_000);
    await open(page, 1600);
    await needData(page);
    const bad: string[] = [];
    for (let w = 1600; w >= 320; w -= 40) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(100);
      const r = await tid(page, "airfare-top").evaluate((el) => {
        const chips = [...el.querySelectorAll<HTMLElement>('[data-testid="airfare-top-chip"]')];
        const out: string[] = [];
        if (new Set(chips.map((c) => Math.round(c.getBoundingClientRect().top))).size > 1) out.push("칩 여러 줄");
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent!.trim()) continue;
          const g = document.createRange();
          g.selectNodeContents(n);
          if (new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size > 1) out.push(`줄바꿈 ${n.textContent}`);
        }
        const last = chips.at(-1)!;
        let sc: HTMLElement | null = last.parentElement;
        while (sc && sc !== el && sc.scrollWidth <= sc.clientWidth + 1) sc = sc.parentElement;
        if (last.getBoundingClientRect().right > el.getBoundingClientRect().right + 1 && !["auto", "scroll"].includes(getComputedStyle(sc!).overflowX)) out.push("넘친 칩을 밀 수 없음");
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push("페이지 가로 넘침");
        return out;
      });
      bad.push(...r.map((x) => `${w}: ${x}`));
    }
    expect(bad).toEqual([]);
  });

  test("390px — 칩 누르는 영역 44px · 초점 표시", async ({ page }) => {
    await open(page, 390);
    await needData(page);
    const chip = tid(page, "airfare-top-chip").first();
    await chip.scrollIntoViewIfNeeded();
    const missed = await chip.evaluate((e) => {
      e.scrollIntoView({ block: "center" });
      const r = e.getBoundingClientRect();
      return [[0, -21], [0, 21], [-21, 0], [21, 0]].filter(([dx, dy]) => { const hit = document.elementFromPoint(r.x + r.width / 2 + dx, r.y + r.height / 2 + dy); return !hit || !(e === hit || e.contains(hit)); });
    });
    expect(missed).toEqual([]);
    await chip.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    expect(await chip.evaluate((e) => getComputedStyle(e).outlineStyle !== "none" && parseFloat(getComputedStyle(e).outlineWidth) > 0)).toBe(true);
  });
});

test.describe("범례 — 날짜 칸 모양 견본", () => {
  test("견본 셋(장식) + 글 설명 · 안내 한 줄 · 색은 날짜 칸과 같음 · 숫자는 띠의 실제 값", async ({ page }) => {
    await open(page);
    await needData(page);
    const legend = tid(page, "airfare-legend");
    for (const t of ["가장 저렴한 날", "싼 편", "비싼 편", "가격은 만 원 단위 · 날짜를 누르면 탑승권이 바뀝니다"]) await expect(legend).toContainText(t);
    const all = await days(page);
    const man = all.map((d) => (d.price / 10000).toFixed(1));
    for (const kind of ["best", "low", "high"]) {
      const s = legend.locator(`[data-testid="airfare-sample"][data-kind="${kind}"]`);
      await expect(s).toHaveCount(1);
      await expect(s).toHaveAttribute("aria-hidden", "true");
      const text = (await s.textContent())!.trim();
      if (text && /\d/.test(text)) expect(man, `${kind} ${text}`).toContain(text);
    }
    await expect(legend.locator('[data-kind="best"]')).toHaveText((Math.min(...all.map((d) => d.price)) / 10000).toFixed(1));
    for (const [kind, tier] of [["low", "low"], ["high", "high"]] as const) {
      const cell = page.locator(`[data-testid="airfare-day"][data-tier="${tier}"][aria-pressed="false"] .pr`).first();
      if (!(await cell.count())) continue;
      const color = await cell.evaluate((e) => getComputedStyle(e).color);
      const sample = await legend.locator(`[data-kind="${kind}"]`).evaluate((e) => getComputedStyle(e.querySelector("*") ?? e).color);
      expect(sample, kind).toBe(color);
    }
    const [strip, lg] = await Promise.all([tid(page, "airfare-scroll").boundingBox(), legend.boundingBox()]);
    expect(lg!.y).toBeGreaterThanOrEqual(strip!.y + strip!.height - 1);
  });
});
