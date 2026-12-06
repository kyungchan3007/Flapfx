// 작업 0493 — 홈 국제항공료 지수 막대: 값 글 · 이번 달 · 휴대폰 가로 막대 · 요금 판 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   시안: .tmp/mockup-0493-airfare-v2.png · v3.png · 요구: .agents/specs/0493-airfare-bars/prd.md 완료 기준
//   DOM 계약(builder) — 이름은 sdd 와 test 가 정함
//     넓은 화면 svg[data-testid=year-bars] 안
//       year-value   막대 위 값 글 12개(값 있는 달마다) data-month · 글 "122.4"(소수 한 자리)
//       year-bar     이번 달 막대에 data-now="true"(그 밖은 속성 없음 또는 "false") · 이번 달 막대 채움은 var(--hav-pin-cheap) 단색 또는 첫 정지점이 그 색인 그라데이션
//       year-now     "이번 달" 말풍선 하나 · year-tag(data-kind=high|low) 는 기존 그대로
//     휴대폰 가로 막대 ol[data-testid=year-hbars]  (넓은 화면 svg 와 둘 다 DOM 에 있고 컨테이너 폭 560 으로 하나만 보임)
//       year-hrow    li 12개 data-month · data-now · 안에: year-hmonth(달 글) · year-htrack(막대 칸) 안 year-hfill(채움 · 폭 % = 20 + 80 × 위치) · year-hvalue(값 글)
//       year-htag    꼬리표 data-kind=high|low|now · 글 "가장 비싼 달" · "가장 저렴한 달" · "이번 달" · 값 왼쪽 같은 줄
//     범례 year-legend-now  "이번 달(12월)"  ·  각주 p[data-testid=year-note]
//     요금 판 section[data-testid=fare-rank] (범례 아래 · 각주 위)
//       fare-rank-line 위 3px 선 · fare-rank-title "12월 출발 실제 항공료" · fare-rank-sub "인천국제공항 출발 · 왕복 최저가"(넓은 화면만 보임)
//       fare-rank-chip 넓은 화면 "MM.DD 기준" · 휴대폰 "인천 출발 왕복 최저가 · MM.DD 기준" (기준 날짜 없으면 칩 없음)
//       ol[data-testid=fare-rank-list] > li[data-testid=fare-rank-row][data-rank] 안: fare-rank-no · fare-rank-city · fare-rank-low(1위만 "최저") · fare-rank-track 안 fare-rank-bar(폭 %) · fare-rank-price(글 "26.8만 원" · data-final = 같은 글)
//       a[data-testid=fare-rank-link] "도시 N곳 요금 모두 보기 ›" → /flights
//   값은 빌드 때 받은 것 — 숫자는 고정하지 않고 모양 · 순서 · 관계만 · 이번 달 지수 · 달력 자료가 없으면 건너뜀(자료 조건)
import { type Locator, type Page, expect, test } from "@playwright/test";
import { tid } from "./chart-helpers";

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;
const section = (page: Page) => tid(page, "year-section");
const num = (s: string | null) => Number((s ?? "").replace(/[^\d.]/g, ""));
const open = async (page: Page, reduced = true) => {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  test.skip((await section(page).count()) === 0, "지수 자료 없음");
  await section(page).scrollIntoViewIfNeeded();
};
const hasNow = async (page: Page) => (await tid(page, "year-legend-now").count()) > 0;
const rect = async (loc: Locator) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("화면에 없음");
  return b;
};
type R = { x: number; y: number; width: number; height: number };
const hit = (a: R, b: R) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test.describe("넓은 화면 — 막대 위 값 글 · 이번 달", () => {
  test.beforeEach(({ page }) => test.skip(isPhone(page), "넓은 화면만"));

  test("값 글 12개 — 소수 한 자리 · 달 순서 · 그래프 안", async ({ page }) => {
    await open(page);
    const values = tid(page, "year-bars").locator('[data-testid="year-value"]');
    const n = await values.count();
    expect(n).toBeGreaterThan(1);
    const texts = await values.allTextContents();
    for (const t of texts) expect(t.trim(), "값 글").toMatch(/^\d{2,3}\.\d$/);
    const months = await values.evaluateAll((els) => els.map((e) => Number(e.getAttribute("data-month"))));
    expect(months).toEqual([...months].sort((a, b) => a - b));
    const bars = await tid(page, "year-bars").locator('[data-testid="year-bar"]').count();
    expect(n, "막대 수와 값 글 수").toBe(bars);
    const svg = await rect(tid(page, "year-bars"));
    for (let i = 0; i < n; i++) {
      const r = await rect(values.nth(i));
      expect(r.x, `${months[i]}월 왼쪽`).toBeGreaterThanOrEqual(svg.x - 1);
      expect(r.x + r.width, `${months[i]}월 오른쪽`).toBeLessThanOrEqual(svg.x + svg.width + 1);
      expect(r.y, `${months[i]}월 위`).toBeGreaterThanOrEqual(svg.y - 1);
    }
  });

  test("값 글은 막대 바로 위 — 가운데 맞춤 · 막대 위쪽보다 위", async ({ page }) => {
    await open(page);
    const chart = tid(page, "year-bars");
    const pairs = await chart.evaluate((svg) =>
      [...svg.querySelectorAll('[data-testid="year-value"]')].map((v) => {
        const m = v.getAttribute("data-month");
        const bar = svg.querySelector(`[data-testid="year-bar"][data-month="${m}"]`)!.getBoundingClientRect();
        const r = v.getBoundingClientRect();
        return { m, dx: Math.abs(r.left + r.width / 2 - (bar.left + bar.width / 2)), gap: bar.top - r.bottom };
      }),
    );
    for (const p of pairs) {
      expect(p.dx, `${p.m}월 가운데`).toBeLessThanOrEqual(2);
      expect(p.gap, `${p.m}월 막대 위`).toBeGreaterThanOrEqual(-1);
    }
  });

  test("이번 달 막대 하나 — 진한 파랑(pin-cheap) · 다른 막대는 이번 달 아님", async ({ page }) => {
    await open(page);
    test.skip(!(await hasNow(page)), "이번 달 지수 아직 없음");
    const now = tid(page, "year-bars").locator('[data-testid="year-bar"][data-now="true"]');
    await expect(now).toHaveCount(1);
    const fill = await now.evaluate((g) => {
      const p = [...g.querySelectorAll("path")].map((x) => x.getAttribute("fill") ?? "")[0] ?? "";
      const m = p.match(/url\(#([^)]+)\)/);
      if (!m) return p;
      const stop = (g as SVGGraphicsElement).ownerSVGElement!.querySelector(`#${CSS.escape(m[1])} stop`);
      return stop?.getAttribute("stop-color") ?? "";
    });
    expect(fill.replace(/\s/g, "")).toBe("var(--hav-pin-cheap)");
    const month = Number(await now.getAttribute("data-month"));
    expect(await tid(page, "year-legend-now").textContent()).toMatch(new RegExp(`이번 달\\(${month}월\\)`));
  });

  test('"이번 달" 말풍선 하나 · 말풍선 셋이 서로 · 값 글과 겹치지 않음', async ({ page }) => {
    await open(page);
    test.skip(!(await hasNow(page)), "이번 달 지수 아직 없음");
    const chart = tid(page, "year-bars");
    await expect(chart.locator('[data-testid="year-now"]')).toHaveCount(1);
    await expect(chart.locator('[data-testid="year-now"]')).toContainText("이번 달");
    const boxes = await chart.evaluate((svg) => {
      const body = (g: Element) => {
        const parts = [...g.querySelectorAll("rect, text")].map((e) => e.getBoundingClientRect());
        const l = Math.min(...parts.map((r) => r.left)), t = Math.min(...parts.map((r) => r.top));
        return { x: l, y: t, width: Math.max(...parts.map((r) => r.right)) - l, height: Math.max(...parts.map((r) => r.bottom)) - t };
      };
      return {
        tags: [...svg.querySelectorAll('[data-testid="year-tag"], [data-testid="year-now"]')].map((g) => ({ name: g.getAttribute("data-kind") ?? "now", ...body(g) })),
        values: [...svg.querySelectorAll('[data-testid="year-value"]')].map((v) => {
          const r = v.getBoundingClientRect();
          return { name: `${v.getAttribute("data-month")}월 값`, x: r.left, y: r.top, width: r.width, height: r.height };
        }),
      };
    });
    expect(boxes.tags).toHaveLength(3);
    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 3; j++) expect(hit(boxes.tags[i], boxes.tags[j]), `${boxes.tags[i].name} × ${boxes.tags[j].name}`).toBe(false);
      for (const v of boxes.values) expect(hit(boxes.tags[i], v), `${boxes.tags[i].name} × ${v.name}`).toBe(false);
    }
    const svg = await rect(chart);
    for (const t of boxes.tags) {
      expect(t.x, `${t.name} 왼쪽`).toBeGreaterThanOrEqual(svg.x - 1);
      expect(t.x + t.width, `${t.name} 오른쪽`).toBeLessThanOrEqual(svg.x + svg.width + 1);
    }
  });

  test("가장 비싼 달 · 가장 저렴한 달 말풍선은 기존 그대로(톤 · 글)", async ({ page }) => {
    await open(page);
    const chart = tid(page, "year-bars");
    await expect(chart.locator('[data-testid="year-tag"][data-kind="high"]')).toContainText("가장 비싼 달");
    await expect(chart.locator('[data-testid="year-tag"][data-kind="low"]')).toContainText("가장 저렴한 달");
    await expect(chart.locator('[data-testid="year-bar"][data-tone="high"]')).toHaveCount(1);
    await expect(chart.locator('[data-testid="year-bar"][data-tone="low"]')).toHaveCount(1);
  });

  test("범례 — 이번 달(N월) 항목이 기존 셋 뒤에 추가", async ({ page }) => {
    await open(page);
    test.skip(!(await hasNow(page)), "이번 달 지수 아직 없음");
    const legend = tid(page, "year-legend-now").locator("xpath=ancestor::ul[1]");
    const items = await legend.locator("li").allTextContents();
    expect(items.map((s) => s.trim())).toEqual(expect.arrayContaining(["가장 비싼 달", "가장 저렴한 달", "나머지 달"]));
    expect(items.some((s) => /^이번 달\(\d{1,2}월\)$/.test(s.trim()))).toBe(true);
  });
});

test.describe("그래프 이름 — 달마다 값 · 이번 달", () => {
  test("넓은 화면 svg · 휴대폰 목록 모두 값 12달과 이번 달이 이름에 있음", async ({ page }) => {
    await open(page);
    const phone = isPhone(page);
    const holder = phone ? tid(page, "year-hbars") : tid(page, "year-bars");
    const label = (await holder.getAttribute("aria-label")) ?? "";
    const values = phone ? await tid(page, "year-hvalue").allTextContents() : await tid(page, "year-value").allTextContents();
    const months = phone ? await tid(page, "year-hrow").evaluateAll((e) => e.map((x) => x.getAttribute("data-month"))) : await tid(page, "year-value").evaluateAll((e) => e.map((x) => x.getAttribute("data-month")));
    months.forEach((m, i) => expect(label, `${m}월`).toContain(`${m}월 ${values[i].trim()}`));
    if (await hasNow(page)) expect(label).toContain("이번 달");
    else expect(label).not.toContain("이번 달");
  });
});

test.describe("휴대폰 — 가로 막대 12줄", () => {
  test.beforeEach(({ page }) => test.skip(!isPhone(page), "휴대폰만"));

  test("가로 막대만 보이고 넓은 화면 svg 는 숨김", async ({ page }) => {
    await open(page);
    await expect(tid(page, "year-hbars")).toBeVisible();
    await expect(tid(page, "year-bars")).toBeHidden();
    expect(await tid(page, "year-hbars").evaluate((e) => e.tagName)).toBe("OL");
  });

  test("줄 12개 · 줄 높이 같음 · 막대 칸 폭 같음 · 달 · 값 글", async ({ page }) => {
    await open(page);
    const rows = tid(page, "year-hrow");
    const n = await rows.count();
    expect(n).toBe(await tid(page, "year-hrow").evaluateAll((e) => e.length));
    expect(n).toBeGreaterThan(1);
    const m = await rows.evaluateAll((els) =>
      els.map((li) => {
        const h = (id: string) => li.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect();
        return { month: li.getAttribute("data-month"), top: h("year-hmonth").top, rowH: Math.max(h("year-hmonth").height, h("year-htrack").height, h("year-hvalue").height), track: h("year-htrack").width, trackL: h("year-htrack").left, valueL: h("year-hvalue").left, valueText: li.querySelector('[data-testid="year-hvalue"]')!.textContent, monthText: li.querySelector('[data-testid="year-hmonth"]')!.textContent };
      }),
    );
    for (const r of m) expect(r.valueText?.trim(), `${r.month}월 값`).toMatch(/^\d{2,3}\.\d$/);
    for (const r of m) expect(r.monthText?.trim(), "달 글").toBe(`${r.month}월`);
    const tops = m.map((r) => r.top);
    const gaps = tops.slice(1).map((t, i) => t - tops[i]);
    for (const g of gaps) expect(Math.abs(g - gaps[0]), "줄 간격").toBeLessThanOrEqual(1);
    for (const r of m) expect(Math.abs(r.track - m[0].track), "막대 칸 폭").toBeLessThanOrEqual(0.5);
    for (const r of m) expect(Math.abs(r.trackL - m[0].trackL), "막대 칸 왼쪽").toBeLessThanOrEqual(0.5);
    for (const r of m) expect(Math.abs(r.valueL - m[0].valueL), "값 글 왼쪽").toBeLessThanOrEqual(1);
  });

  test("막대 채움 폭 = 20 + 위치 × 80 % — 최저 20 · 최고 100 · 값 순서와 같음", async ({ page }) => {
    await open(page);
    const info = await tid(page, "year-hrow").evaluateAll((els) =>
      els.map((li) => {
        const t = li.querySelector('[data-testid="year-htrack"]')!.getBoundingClientRect().width;
        const f = li.querySelector('[data-testid="year-hfill"]')!.getBoundingClientRect().width;
        return { v: Number(li.querySelector('[data-testid="year-hvalue"]')!.textContent), pct: (f / t) * 100 };
      }),
    );
    const lo = Math.min(...info.map((i) => i.v));
    const hi = Math.max(...info.map((i) => i.v));
    for (const i of info) expect(i.pct, `${i.v}`).toBeCloseTo(hi === lo ? i.pct : 20 + ((i.v - lo) / (hi - lo)) * 80, 0);
    expect(Math.min(...info.map((i) => i.pct))).toBeCloseTo(20, 0);
    expect(Math.max(...info.map((i) => i.pct))).toBeCloseTo(100, 0);
  });

  test("꼬리표 — 가장 비싼 달 · 가장 저렴한 달 · 이번 달 · 값 왼쪽 같은 줄", async ({ page }) => {
    await open(page);
    const now = await hasNow(page);
    const tags = tid(page, "year-htag");
    await expect(tags).toHaveCount(now ? 3 : 2);
    const kinds = await tags.evaluateAll((e) => e.map((x) => [x.getAttribute("data-kind"), x.textContent?.trim()]));
    expect(Object.fromEntries(kinds)).toMatchObject({ high: "가장 비싼 달", low: "가장 저렴한 달", ...(now ? { now: "이번 달" } : {}) });
    const geo = await tags.evaluateAll((els) =>
      els.map((t) => {
        const li = t.closest('[data-testid="year-hrow"]')!;
        const tr = t.getBoundingClientRect();
        const v = li.querySelector('[data-testid="year-hvalue"]')!.getBoundingClientRect();
        const row = li.querySelector('[data-testid="year-hmonth"]')!.getBoundingClientRect();
        return { kind: t.getAttribute("data-kind"), right: tr.right, valueLeft: v.left, mid: (tr.top + tr.bottom) / 2, rowTop: row.top, rowBottom: row.bottom, left: tr.left, track: li.querySelector('[data-testid="year-htrack"]')!.getBoundingClientRect().left };
      }),
    );
    for (const g of geo) {
      expect(g.right, `${g.kind} 값 왼쪽`).toBeLessThanOrEqual(g.valueLeft + 0.5);
      expect(g.mid, `${g.kind} 같은 줄`).toBeGreaterThanOrEqual(g.rowTop - 2);
      expect(g.mid, `${g.kind} 같은 줄`).toBeLessThanOrEqual(g.rowBottom + 2);
      expect(g.left, `${g.kind} 막대 칸 오른쪽`).toBeGreaterThanOrEqual(g.track);
    }
  });

  test("이번 달 줄 — data-now 하나 · 진한 파랑(pin-cheap) 채움", async ({ page }) => {
    await open(page);
    test.skip(!(await hasNow(page)), "이번 달 지수 아직 없음");
    const row = tid(page, "year-hrow").and(page.locator('[data-now="true"]'));
    await expect(row).toHaveCount(1);
    const month = await row.getAttribute("data-month");
    expect(await tid(page, "year-legend-now").textContent()).toMatch(new RegExp(`이번 달\\(${month}월\\)`));
    const bg = await row.locator('[data-testid="year-hfill"]').evaluate((e) => getComputedStyle(e).backgroundColor);
    const ref = await page.evaluate(() => {
      const d = document.createElement("i");
      d.style.color = "var(--hav-pin-cheap)";
      document.body.append(d);
      const c = getComputedStyle(d).color;
      d.remove();
      return c;
    });
    expect(bg).toBe(ref);
  });

  for (const w of [320, 360, 412, 559]) {
    test(`폭 ${w} — 가로 넘침 없음 · 가로 막대 보임 · 꼬리표 값과 안 겹침`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await open(page);
      await expect(tid(page, "year-hbars")).toBeVisible();
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, "가로 넘침").toBeLessThanOrEqual(0);
      const inside = await tid(page, "year-hbars").evaluate((ol) => {
        const box = ol.getBoundingClientRect();
        return [...ol.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1); }).length;
      });
      expect(inside, "목록 밖으로 나간 요소").toBe(0);
      const tags = await tid(page, "year-htag").evaluateAll((els) => els.map((t) => ({ r: t.getBoundingClientRect().right, v: t.closest('[data-testid="year-hrow"]')!.querySelector('[data-testid="year-hvalue"]')!.getBoundingClientRect().left })));
      for (const t of tags) expect(t.r).toBeLessThanOrEqual(t.v + 0.5);
    });
  }
});

test.describe("서버 첫 그림 · 자바스크립트 없음", () => {
  test("서버 HTML 에 가로 막대와 넓은 화면 svg 가 둘 다 있음 (폭 재서 고르지 않음)", async ({ request }) => {
    const html = await (await request.get("/")).text();
    test.skip(!html.includes('data-testid="year-section"'), "지수 자료 없음");
    expect(html).toContain('data-testid="year-hbars"');
    expect(html).toContain('data-testid="year-bars"');
    expect((html.match(/data-testid="year-hrow"/g) ?? []).length).toBeGreaterThan(1);
  });

  test.describe("JS 끄기", () => {
    test.use({ javaScriptEnabled: false });
    test("휴대폰 폭이면 가로 막대만 · 넓은 화면 폭이면 svg 만 보임", async ({ page }) => {
      await page.goto("/");
      test.skip((await section(page).count()) === 0, "지수 자료 없음");
      if (isPhone(page)) {
        await expect(tid(page, "year-hbars")).toBeVisible();
        await expect(tid(page, "year-bars")).toBeHidden();
      } else {
        await expect(tid(page, "year-bars")).toBeVisible();
        await expect(tid(page, "year-hbars")).toBeHidden();
      }
    });
  });

  test("하이드레이션 뒤 구역 높이 · 가로 막대 자리가 바뀌지 않음 (JS 끈 첫 그림 = 켠 뒤)", async ({ page, browser }) => {
    const off = await browser.newContext({ javaScriptEnabled: false, viewport: page.viewportSize(), baseURL: "http://127.0.0.1:4399", userAgent: await page.evaluate(() => navigator.userAgent), isMobile: isPhone(page), hasTouch: isPhone(page), deviceScaleFactor: isPhone(page) ? 2.625 : 1 });
    const p0 = await off.newPage();
    await p0.goto("/");
    test.skip((await section(p0).count()) === 0, "지수 자료 없음");
    const first = { h: (await rect(section(p0))).height, hb: isPhone(page) ? (await rect(tid(p0, "year-hbars"))).height : null };
    await off.close();
    await open(page);
    await page.waitForTimeout(3500);
    const after = { h: (await rect(section(page))).height, hb: isPhone(page) ? (await rect(tid(page, "year-hbars"))).height : null };
    expect(Math.abs(after.h - first.h), "구역 높이").toBeLessThanOrEqual(2);
    if (first.hb !== null && after.hb !== null) expect(Math.abs(after.hb - first.hb), "가로 막대 높이").toBeLessThanOrEqual(1);
  });
});

test.describe("요금 판 — N월 출발 실제 항공료", () => {
  const plate = (page: Page) => tid(page, "fare-rank");
  const openPlate = async (page: Page, reduced = true) => {
    await open(page, reduced);
    test.skip((await plate(page).count()) === 0, "달력 자료 없음 · 이번 달 출발 없음 · 판을 그리지 않음");
    await plate(page).scrollIntoViewIfNeeded();
  };

  test("제목 · 줄 1~6 · 순위 1부터 · 도시 · 영문 공항 코드 없음", async ({ page }) => {
    await openPlate(page);
    await expect(tid(page, "fare-rank-title")).toHaveText(/^\d{1,2}월 출발 실제 항공료$/);
    const rows = tid(page, "fare-rank-row");
    const n = await rows.count();
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThanOrEqual(6);
    const info = await rows.evaluateAll((els) => els.map((r) => ({ rank: r.getAttribute("data-rank"), no: r.querySelector('[data-testid="fare-rank-no"]')?.textContent?.trim(), city: r.querySelector('[data-testid="fare-rank-city"]')?.textContent?.trim() })));
    info.forEach((r, i) => {
      expect(r.rank).toBe(String(i + 1));
      expect(r.no).toBe(String(i + 1));
      expect(r.city, "도시").toMatch(/^[가-힣 ]+$/);
    });
    expect(await plate(page).innerText(), "영문 공항 코드").not.toMatch(/\b[A-Z]{3}\b/);
    expect(await plate(page).innerText()).not.toContain("→");
  });

  test('가격 글 "26.8만 원" · 싼 순(오름차순) · 1위만 "최저"', async ({ page }) => {
    await openPlate(page);
    const prices = await tid(page, "fare-rank-price").allTextContents();
    for (const p of prices) expect(p.replace(/\s+/g, " ").trim(), "가격").toMatch(/^\d{1,3}\.\d만 원$/);
    const v = prices.map(num);
    expect(v).toEqual([...v].sort((a, b) => a - b));
    await expect(tid(page, "fare-rank-low")).toHaveCount(1);
    await expect(tid(page, "fare-rank-low")).toHaveText("최저");
    expect(await tid(page, "fare-rank-row").first().locator('[data-testid="fare-rank-low"]').count()).toBe(1);
  });

  test("막대 폭 = 가격 / 6곳 중 최고가 — 마지막 줄 100% · 오름차순", async ({ page }) => {
    await openPlate(page);
    const info = await tid(page, "fare-rank-row").evaluateAll((els) =>
      els.map((r) => {
        const t = r.querySelector('[data-testid="fare-rank-track"]')!.getBoundingClientRect().width;
        const b = r.querySelector('[data-testid="fare-rank-bar"]')!.getBoundingClientRect().width;
        return { price: Number((r.querySelector('[data-testid="fare-rank-price"]')!.textContent ?? "").replace(/[^\d.]/g, "")), pct: (b / t) * 100 };
      }),
    );
    const max = Math.max(...info.map((i) => i.price));
    for (const i of info) expect(i.pct, `${i.price}`).toBeCloseTo((i.price / max) * 100, 0);
    expect(info.at(-1)!.pct).toBeCloseTo(100, 0);
  });

  test("링크 — 도시 N곳 요금 모두 보기 › → /flights · 이름이 보이는 글과 같음", async ({ page }) => {
    await openPlate(page);
    const link = tid(page, "fare-rank-link");
    await expect(link).toHaveText(/^도시 \d+곳 요금 모두 보기 ›$/);
    await expect(link).toHaveAttribute("href", /\/flights\/?$/);
    const visible = ((await link.textContent()) ?? "").replace(/\s+/g, " ").trim();
    await expect(page.getByRole("link", { name: visible, exact: true }).and(link)).toHaveCount(1);
    expect(num(visible), "도시 수 ≥ 줄 수").toBeGreaterThanOrEqual(await tid(page, "fare-rank-row").count());
  });

  test("자리 — 범례 아래 · 각주 위 · 판 위 3px 선", async ({ page }) => {
    await openPlate(page);
    const legend = await rect(tid(page, "year-legend-now").or(page.locator('[data-testid="year-section"] ul').first()).first());
    const box = await rect(plate(page));
    const note = await rect(tid(page, "year-note"));
    expect(box.y, "범례 아래").toBeGreaterThanOrEqual(legend.y + legend.height - 1);
    expect(box.y + box.height, "각주 위").toBeLessThanOrEqual(note.y + 1);
    const line = await tid(page, "fare-rank-line").boundingBox();
    expect(line?.height).toBeCloseTo(3, 0);
    expect(line!.y).toBeLessThanOrEqual(box.y + 3);
  });

  test("목록 구조 — ol 안 li · 목록 이름 · 칩 점은 장식", async ({ page }) => {
    await openPlate(page);
    const list = tid(page, "fare-rank-list");
    expect(await list.evaluate((e) => e.tagName)).toBe("OL");
    expect(await list.evaluate((e) => [...e.children].every((c) => c.tagName === "LI"))).toBe(true);
    await expect(list).toHaveAccessibleName(/항공료/);
    await expect(plate(page).locator("i[aria-hidden='true'], [aria-hidden='true']").first()).toBeAttached();
  });

  test("기준 날짜 칩 — MM.DD 기준 (받은 날이 없으면 칩 없음)", async ({ page }) => {
    await openPlate(page);
    const chip = tid(page, "fare-rank-chip");
    test.skip((await chip.count()) === 0, "기준 날짜 없음 · 칩을 그리지 않음");
    // 휴대폰의 앞 글("인천 출발 왕복 최저가 · ")은 CSS 가 붙여도 됨 — 글 + ::before 를 함께 읽음
    const t = (await chip.first().evaluate((e) => (getComputedStyle(e, "::before").content.replace(/^["']|["']$/g, "").replace(/^none$|^normal$/, "")) + (e.textContent ?? ""))).replace(/\s+/g, " ").trim();
    expect(t).toMatch(isPhone(page) ? /^인천 출발 왕복 최저가 · \d{2}\.\d{2} 기준$/ : /^\d{2}\.\d{2} 기준$/);
    const sub = tid(page, "fare-rank-sub");
    if (isPhone(page)) await expect(sub).toBeHidden();
    else await expect(sub).toHaveText("인천국제공항 출발 · 왕복 최저가");
  });

  test("넓은 화면은 2열 × 3줄 · 휴대폰은 1열", async ({ page }) => {
    await openPlate(page);
    const xs = await tid(page, "fare-rank-row").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    if (isPhone(page)) expect(new Set(xs).size, "1열").toBe(1);
    else {
      test.skip(xs.length < 4, "도시 4곳 미만");
      expect(new Set(xs).size, "2열").toBe(2);
      expect(xs.slice(0, 3).every((x) => x === xs[0])).toBe(true);
      expect(xs[3]).toBeGreaterThan(xs[0]);
    }
  });

  test("움직임 줄이기 — 처음부터 최종 모양(가격 글 = data-final · 막대 최종 폭)", async ({ page }) => {
    await openPlate(page, true);
    const prices = tid(page, "fare-rank-price");
    const n = await prices.count();
    for (let i = 0; i < n; i++) {
      const p = prices.nth(i);
      expect(((await p.textContent()) ?? "").trim()).toBe(((await p.getAttribute("data-final")) ?? "").trim());
    }
    const last = tid(page, "fare-rank-row").last();
    const w = await last.evaluate((r) => r.querySelector('[data-testid="fare-rank-bar"]')!.getBoundingClientRect().width / r.querySelector('[data-testid="fare-rank-track"]')!.getBoundingClientRect().width);
    expect(w).toBeGreaterThan(0.99);
    const op = await tid(page, "fare-rank-row").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(op.every((o) => o === "1")).toBe(true);
  });

  test("모션 — 줄이 차례로 떠오르고 막대가 자람 · 끝나면 최종 모양", async ({ page }) => {
    await openPlate(page, false);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await plate(page).scrollIntoViewIfNeeded();
    const early = await tid(page, "fare-rank-bar").first().evaluate((e) => e.getBoundingClientRect().width);
    await page.waitForTimeout(3500);
    const done = await tid(page, "fare-rank-bar").first().evaluate((e) => e.getBoundingClientRect().width);
    expect(early, "자라는 중").toBeLessThan(done);
    const op = await tid(page, "fare-rank-row").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(op.every((o) => o === "1")).toBe(true);
  });

  test("글자 대비 4.5:1 — 값 글 · 도시 · 가격 · 링크", async ({ page }) => {
    await openPlate(page);
    const targets = ["fare-rank-title", "fare-rank-city", "fare-rank-price", "fare-rank-link", "fare-rank-no"];
    const out = await page.evaluate((ids) => {
      const lum = (c: number[]) => { const f = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const parse = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
      const bgOf = (el: Element) => { for (let e: Element | null = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.95) return c; } return [255, 255, 255]; };
      return ids.map((id) => {
        const el = document.querySelector(`[data-testid="${id}"]`);
        if (!el) return { id, ratio: 99 };
        const fg = parse(getComputedStyle(el).color), bg = bgOf(el);
        const [a, b] = [lum(fg), lum(bg)];
        return { id, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
      });
    }, targets);
    for (const o of out) expect(o.ratio, o.id).toBeGreaterThanOrEqual(4.5);
  });
});

test.describe("높이 · 위치가 움직임으로 바뀌지 않음", () => {
  test("모션이 도는 동안 구역 높이 · 아래 요소 위치가 같음", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    test.skip((await section(page).count()) === 0, "지수 자료 없음");
    await section(page).scrollIntoViewIfNeeded();
    const samples: { h: number; below: number }[] = [];
    for (let i = 0; i < 30; i++) {
      samples.push(await page.evaluate(() => {
        const s = document.querySelector('[data-testid="year-section"]')!;
        const nx = s.nextElementSibling;
        return { h: s.getBoundingClientRect().height, below: nx ? nx.getBoundingClientRect().top + window.scrollY - s.getBoundingClientRect().top - window.scrollY : 0 };
      }));
      await page.waitForTimeout(150);
    }
    expect(Math.max(...samples.map((s) => s.h)) - Math.min(...samples.map((s) => s.h)), "구역 높이").toBeLessThanOrEqual(1);
    expect(Math.max(...samples.map((s) => s.below)) - Math.min(...samples.map((s) => s.below)), "아래 요소 자리").toBeLessThanOrEqual(1);
  });

  for (const w of [320, 390, 559, 560, 768, 1024, 1280, 1600]) {
    test(`폭 ${w} — 가로 넘침 없음 · 구역 안 요소가 서로 겹치지 않음`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await open(page);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, "가로 넘침").toBeLessThanOrEqual(0);
      const ids = ["fare-rank", "year-note"];
      const rs = [];
      for (const id of ids) if ((await tid(page, id).count()) > 0) rs.push({ id, ...(await rect(tid(page, id))) });
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) expect(hit(rs[i], rs[j]), `${rs[i].id} × ${rs[j].id}`).toBe(false);
      const plateEl = tid(page, "fare-rank");
      if ((await plateEl.count()) > 0) {
        const out = await plateEl.evaluate((p) => { const b = p.getBoundingClientRect(); return [...p.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < b.left - 1 || r.right > b.right + 1); }).length; });
        expect(out, "판 밖으로 나간 요소").toBe(0);
      }
    });
  }
});
