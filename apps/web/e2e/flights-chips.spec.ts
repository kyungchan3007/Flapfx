// 작업 0437 PR 2 — /flights 도시 칩: 한 줄 + 더보기 판 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요청: "무조건 UI 가 넘어가서 줄바꿈된다? 그러면 … 더보기를 클릭해서 따로 보여준다거나" · 시안 .tmp/flights-chips-mock/proto/index.html "B 더보기"
//   자료: 고정 자료 빌드 — FIXTURE_CAL=16 node e2e/fixture-api.mjs 뒤 TRIPFX_API_URL=http://127.0.0.1:4398 AIRFARE_FIXTURE=1 npm run build (8곳 + 동남아 7곳 · 지금 빌드 자료에 어느 공항이 있는지는 정해 두지 않음 · 작업 0471)
//     새 도시 자료가 없는 빌드(CI · 운영 API 첫 수집 전)에서는 "동남아" 묶음 검사를 건너뜀
//   builder 표시: airfare-chip(줄) · airfare-more · airfare-pane · airfare-pane-chip
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const SEA = ["CEB", "DPS", "KUL", "HKT", "CNX", "HAN", "SGN", "CXR"]; // 동남아 추가 공항(화면 순서) — 받은 것만 화면에 나옴
const more = (page: Page) => tid(page, "airfare-more");
const pane = (page: Page) => tid(page, "airfare-pane");
const paneChip = (page: Page, a: string) => page.locator(`[data-testid="airfare-pane-chip"][data-airport="${a}"]`);
const rowAirports = (page: Page) => tid(page, "airfare-chip").evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => e.getAttribute("data-airport")!));
const paneAirports = (page: Page) => tid(page, "airfare-pane-chip").evaluateAll((els) => els.map((e) => e.getAttribute("data-airport")!));
const hasSea = async (page: Page) => (await paneChip(page, "CEB").count()) + (await page.locator('[data-testid="airfare-chip"][data-airport="CEB"]').count()) > 0;

const open = async (page: Page, width = 1440) => {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/flights");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await tid(page, "airfare-section").scrollIntoViewIfNeeded();
  test.skip((await tid(page, "airfare-chip").count()) === 0, "항공권 자료가 없는 빌드");
};
const openPane = async (page: Page) => {
  await more(page).click();
  await expect(pane(page)).toBeVisible();
};
/** 줄: 칩 · 단추의 세로 가운데가 하나 · 잘린 칩 없음 · 가로 넘침 없음 */
const rowProblems = (page: Page) =>
  page.evaluate(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-testid="airfare-chip"], [data-testid="airfare-more"]')].filter((e) => e.checkVisibility());
    const bad: string[] = [];
    const mids = new Set(els.map((e) => Math.round((e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2) / 4)));
    if (mids.size > 1) bad.push(`여러 줄 ${[...mids].join(",")}`);
    const section = document.querySelector('[data-testid="airfare-section"] .max-w-page')!.getBoundingClientRect();
    for (const e of els) {
      const r = e.getBoundingClientRect();
      const name = (e.textContent ?? "").trim();
      if (r.left < section.left - 1 || r.right > section.right + 1) bad.push(`${name} 영역 밖`);
      for (let a = e.parentElement; a; a = a.parentElement) {
        if (getComputedStyle(a).overflowX === "visible") continue;
        const c = a.getBoundingClientRect();
        if (r.left < c.left - 1 || r.right > c.right + 1) bad.push(`${name} 잘림`);
        break;
      }
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) bad.push(`${name} 글 넘침`);
    }
    const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (over > 0) bad.push(`페이지 가로 넘침 ${over}`);
    return bad;
  });

test.describe("칩 줄", () => {
  test("320~1600 — 한 줄 · 반쯤 잘린 칩 없음 · 줄 + 판 = 받은 도시 전부(겹침 · 빠짐 없음)", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, 1600);
    const bad: string[] = [];
    let total = 0;
    for (let w = 1600; w >= 320; w -= 40) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(150);
      for (const p of await rowProblems(page)) bad.push(`${w}: ${p}`);
      const row = await rowAirports(page);
      if (!(await more(page).isVisible())) continue;
      await openPane(page);
      const all = new Set([...row, ...(await paneAirports(page))]);
      total ||= all.size;
      if (all.size !== total) bad.push(`${w}: 도시 수 ${all.size} ≠ ${total}`);
      if (row.length === 0) bad.push(`${w}: 줄에 칩 없음`);
      await more(page).click();
      await expect(pane(page)).toBeHidden();
    }
    expect(bad).toEqual([]);
  });

  test("넓은 글꼴 320 · 390 · 820 · 1440 — 한 줄 · 잘림 없음", async ({ page }) => {
    await open(page);
    await page.addStyleTag({ content: `*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}` });
    for (const w of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(250);
      expect(await rowProblems(page), String(w)).toEqual([]);
    }
  });

  test("폭이 바뀌면 다시 계산 — 좁히면 줄 칩이 줄고 넓히면 돌아옴", async ({ page }) => {
    await open(page, 1440);
    const wide = await rowAirports(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(async () => (await rowAirports(page)).length).toBeLessThan(wide.length);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect.poll(() => rowAirports(page)).toEqual(wide);
  });

  test("단추 글 · 이름 — 1440 '도시 N곳 더 ▼' · 390 '+N ▼' · 이름 '도시 N곳 더 보기' · N = 판 도시 수", async ({ page }) => {
    for (const [w, re] of [[1440, /^도시 (\d+)곳 더 ▼$/], [390, /^\+(\d+) ▼$/]] as const) {
      await open(page, w);
      test.skip(!(await more(page).isVisible()), "판에 넣을 도시가 없는 빌드");
      await expect(more(page)).toHaveText(re);
      const n = Number((await more(page).textContent())!.match(/\d+/)![0]);
      await expect(more(page)).toHaveAccessibleName(new RegExp(`도시 ${n}곳 더 보기$`)); // 작업 0471: 앞에는 화면에 보이는 글
      await openPane(page);
      expect(await paneAirports(page)).toHaveLength(n);
    }
  });
});

test.describe("더보기 판", () => {
  for (const w of [1440, 390]) {
    test(`${w}px — 칩 줄 6px 아래 겹쳐 뜸 · 아래를 밀지 않음 · 화면 안 · 길면 안에서 스크롤`, async ({ page }) => {
      await open(page, w);
      test.skip(!(await more(page).isVisible()), "판에 넣을 도시가 없는 빌드");
      const at = () => page.evaluate(() => [document.querySelector('[data-testid="airfare-pass"]')!.getBoundingClientRect().top + scrollY, document.querySelector('[data-testid="airfare-section"]')!.getBoundingClientRect().height]);
      const before = await at();
      await expect(more(page)).toHaveAttribute("aria-expanded", "false");
      await openPane(page);
      await expect(more(page)).toHaveAttribute("aria-expanded", "true");
      await expect(more(page)).toHaveText("접기 ▲");
      expect(await at()).toEqual(before);
      const [p, rowBottom] = await Promise.all([
        pane(page).boundingBox(),
        page.evaluate(() => Math.max(...[...document.querySelectorAll<HTMLElement>('[data-testid="airfare-chip"], [data-testid="airfare-more"]')].filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect().bottom))),
      ]);
      const top = await pane(page).evaluate((e) => e.getBoundingClientRect().top);
      expect(Math.abs(top - rowBottom - 6), `틈 ${top - rowBottom}`).toBeLessThanOrEqual(2);
      expect(p!.x).toBeGreaterThanOrEqual(0);
      expect(p!.x + p!.width).toBeLessThanOrEqual(w + 0.5);
      expect(await pane(page).evaluate((e) => e.scrollHeight <= e.clientHeight + 1 || ["auto", "scroll"].includes(getComputedStyle(e).overflowY))).toBe(true);
    });
  }

  test("묶음 이름 '다른 도시' · '동남아' — 받은 새 도시는 모두 동남아 · 받지 않은 도시는 어디에도 없음", async ({ page }) => {
    await open(page, 390);
    test.skip(!(await hasSea(page)) && !(await more(page).isVisible()), "판에 넣을 도시가 없는 빌드");
    await openPane(page);
    const group = (name: string) => pane(page).getByRole("group", { name, exact: true });
    await expect(group("다른 도시")).toBeVisible();
    await expect(pane(page)).not.toContainText("동남아 도시 더");
    // 받은 공항은 빌드 자료마다 다름 — 화면에 있는 칩을 기준으로: 새 도시는 전부 "동남아" 묶음에(화면 순서), "다른 도시" · 칩 줄에는 없음
    const codes = (name: string) => group(name).locator('[data-testid="airfare-pane-chip"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-airport")!));
    const other = await codes("다른 도시");
    expect(other.length).toBeGreaterThan(0);
    expect(other.filter((c) => SEA.includes(c))).toEqual([]);
    expect((await rowAirports(page)).filter((c) => SEA.includes(c))).toEqual([]);
    const received = (await paneAirports(page)).filter((c) => SEA.includes(c));
    test.skip(received.length === 0, "새 도시 자료가 없는 빌드");
    expect(await codes("동남아")).toEqual(SEA.filter((c) => received.includes(c)));
  });

  test("판에서 고름 → 닫힘 · 탑승권 도시 바뀜 · 줄에 눌린 칩으로 보임(칸 수 그대로) · 초점이 사라지지 않음", async ({ page }) => {
    for (const w of [1440, 390]) {
      await open(page, w);
      test.skip(!(await more(page).isVisible()), "판에 넣을 도시가 없는 빌드");
      const count = (await rowAirports(page)).length;
      await openPane(page);
      const picked = (await paneAirports(page)).at(-1)!;
      await paneChip(page, picked).click();
      await expect(pane(page)).toBeHidden();
      await expect(more(page)).toHaveAttribute("aria-expanded", "false");
      await expect(tid(page, "airfare-to")).toContainText(picked);
      const row = await rowAirports(page);
      expect(row.at(-1), `${w}`).toBe(picked);
      expect(row.length, `${w} 줄 칸 수`).toBeLessThanOrEqual(count);
      await expect(page.locator(`[data-testid="airfare-chip"][data-airport="${picked}"]`)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator('[data-testid="airfare-chip"][aria-pressed="true"]')).toHaveCount(1);
      expect(await rowProblems(page), `${w}`).toEqual([]);
      expect(await page.evaluate(() => document.activeElement !== document.body), `${w} 초점`).toBe(true);
    }
  });

  test("키보드 — Enter 로 열고 Tab 으로 판 칩 · Esc 로 닫힘 · 초점은 더보기 단추 · Space 로 접기", async ({ page }) => {
    await open(page);
    test.skip(!(await more(page).isVisible()), "판에 넣을 도시가 없는 빌드");
    await more(page).focus();
    await page.keyboard.press("Enter");
    await expect(pane(page)).toBeVisible();
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.testid)).toBe("airfare-pane-chip");
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle !== "none");
    expect(ring).toBe(true);
    await page.keyboard.press("Escape");
    await expect(pane(page)).toBeHidden();
    await expect(more(page)).toBeFocused();
    await page.keyboard.press("Space");
    await expect(pane(page)).toBeVisible();
    await page.keyboard.press("Space");
    await expect(pane(page)).toBeHidden();
  });

  test("390px — 단추 · 줄 칩 · 판 칩 누르는 영역 44px", async ({ page }) => {
    await open(page, 390);
    test.skip(!(await more(page).isVisible()), "판에 넣을 도시가 없는 빌드");
    const missed = (id: string) =>
      tid(page, id).evaluateAll((els) =>
        els.filter((e) => e.checkVisibility()).flatMap((e) => {
          e.scrollIntoView({ block: "center" });
          const r = e.getBoundingClientRect();
          const [cx, cy] = [r.x + r.width / 2, r.y + r.height / 2];
          return [[0, -21], [0, 21]].filter(([dx, dy]) => {
            const hit = document.elementFromPoint(cx + dx, cy + dy);
            return !hit || !(e === hit || e.contains(hit));
          }).length ? [(e.textContent ?? "").trim()] : [];
        }),
      );
    expect(await missed("airfare-more")).toEqual([]);
    expect(await missed("airfare-chip")).toEqual([]);
    await openPane(page);
    expect(await missed("airfare-pane-chip")).toEqual([]);
  });
});
