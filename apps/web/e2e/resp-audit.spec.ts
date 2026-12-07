// 작업 0398 — 반응형 점검 · 작업 0507 에서 줄임 (270 · 390 페이지 넘침(a) / e 동적 변화 전후 높이 · 위치)
//   넘침: 페이지마다 대표 1개(홈 · /currencies · /currencies/JPY · /prices · /prices/VNM · /prices/currency/EUR · /flights · /calc · /about · /design · 404) × 넓은 글꼴
//   폭을 직접 맞추므로 넓은 화면 프로젝트에서만 돎
//   RESP_AUDIT_LIST=1 이면 실패 없이 목록(.tmp/resp-audit/list-*.json) · 문제 폭 캡처(.tmp/resp-audit/shots)만 남김 — 평소에는 하나라도 있으면 실패
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";
import { type Violation, auditDom } from "./resp-audit-check";

const LIST = process.env.RESP_AUDIT_LIST === "1";
const OUT = resolve(process.cwd(), "../../.tmp/resp-audit");
const ONLY = process.env.RESP_AUDIT_ONLY ? new RegExp(process.env.RESP_AUDIT_ONLY) : null; // 점검용: 이름이 맞는 것만
// 작업 0507: 반응형 여정은 270 · 390 의 페이지 넘침(a)만 — 사이 폭 배치는 2단계 스토리북
const WIDTHS = [270, 390];
const WIDE_FONT = `*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}`;

type Variant = { name: string; path: string; settleMs?: number; prep?: (page: Page) => Promise<void>; after?: (page: Page) => Promise<void> };
const VARIANTS: Variant[] = [
  {
    name: "home-sea",
    path: "/",
    settleMs: 700, // 도착지 알약 · 펼침 움직임이 끝난 최종 상태에서 잼(움직이는 동안의 겹침은 설계상)
    // 동남아 기간 장 — 지금 시각이 기간 안이라도 기간 밖이 되지 않게 시계를 앞으로 당기지 않고 그대로 둠(기간이 끝난 뒤에는 기간 안으로 되돌림)
    prep: async (page) => {
      await page.addInitScript(() => {
        const realNow = Date.now.bind(Date);
        const end = Date.parse("2026-12-31T23:59:00+09:00");
        const shift = realNow() >= end ? realNow() - (end - 86_400_000) : 0;
        if (shift > 0) Date.now = () => realNow() - shift;
      });
    },
  },
  { name: "home-default", path: "/", prep: forceDefaultHero },
  {
    name: "home-default-picked",
    path: "/",
    settleMs: 700, // 도착지 알약 · 펼침 움직임이 끝난 최종 상태에서 잼(움직이는 동안의 겹침은 설계상)
    prep: forceDefaultHero,
    after: async (page) => {
      await expect(async () => {
        await page.locator('[data-testid="hero-chip"]').filter({ hasText: "방콕" }).first().click();
        await expect(page.locator('[data-testid="hero-pass"][data-s="0"]')).toHaveAttribute("data-city", "방콕", { timeout: 2000 });
      }).toPass({ timeout: 30_000 });
      await page.waitForTimeout(1200);
    },
  },
  { name: "currencies", path: "/currencies" },
  { name: "currency-USD", path: "/currencies/USD" },
  { name: "currency-JPY", path: "/currencies/JPY" },
  { name: "prices", path: "/prices" },
  { name: "prices-JPN", path: "/prices/JPN" },
  { name: "prices-VNM", path: "/prices/VNM" },
  { name: "prices-FRA", path: "/prices/FRA" },
  { name: "prices-MAC", path: "/prices/MAC" },
  { name: "flights", path: "/flights" },
  { name: "calc", path: "/calc" },
  { name: "about", path: "/about" },
  { name: "404", path: "/__no_such_page__" },
];

async function load(page: Page, v: Variant, wide: boolean) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("flapfx:intro-off", "1");
    } catch {}
  });
  await v.prep?.(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(v.path, { waitUntil: "load" });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(600);
  if (v.after) await v.after(page);
  if (wide) await page.addStyleTag({ content: WIDE_FONT });
}

const settle = (page: Page, ms = 120) => page.evaluate((m) => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, m)))), ms);

// 변형마다 따로 열어 재므로 한 파일 안에서도 나란히 돌려 시간을 줄임(CI · 로컬 모두)
test.describe.configure({ mode: "parallel" });

test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, "폭을 직접 맞춰 재는 점검 — 넓은 화면 프로젝트에서만");
});

// 작업 0507: 페이지마다 대표 1개 · 넘침이 더 잘 나는 넓은 글꼴
const PAGE_NAMES = ["home-sea", "currencies", "currency-JPY", "prices", "prices-VNM", "flights", "calc", "about", "404"];
const OVERFLOW_PAGES: Variant[] = [...VARIANTS.filter((x) => PAGE_NAMES.includes(x.name)), { name: "prices-currency-EUR", path: "/prices/currency/EUR" }, { name: "design", path: "/design" }];

for (const v of OVERFLOW_PAGES.filter((x) => !ONLY || ONLY.test(x.name))) {
  test(`${v.name} — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide`, async ({ page }) => {
    test.setTimeout(600_000);
    await load(page, v, true);
    const groups = new Map<string, { item: string; key: string; widths: number[]; vals: number[] }>();
    let shots = 0;
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 900 });
      await settle(page, v.settleMs);
      const vs: Violation[] = await page.evaluate(auditDom);
      for (const x of vs.filter((o) => o.item === "a")) {
        const g = groups.get(`${x.item}|${x.key}`) ?? { item: x.item, key: x.key, widths: [], vals: [] };
        g.widths.push(w);
        g.vals.push(x.val);
        groups.set(`${x.item}|${x.key}`, g);
      }
      if (LIST && vs.length && shots < WIDTHS.length) {
        mkdirSync(`${OUT}/shots`, { recursive: true });
        await page.screenshot({ path: `${OUT}/shots/${v.name}-${w}.png`, fullPage: true });
        shots++;
      }
    }
    // 폭을 바꿔 가며 이어 잰 값은 그 폭에서 새로 연 값과 다를 수 있음(움직임 · 늦은 계산이 이전 폭 상태로 남음) — 걸린 폭에서 새로 열어 다시 재고, 새로 열어도 하나도 안 나오면 폭을 바꾸다 생긴 값으로 보고 뺌
    for (const [gk, g] of [...groups]) {
      let still = false;
      for (const w of g.widths) {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(v.path, { waitUntil: "load" });
        await page.waitForLoadState("networkidle").catch(() => {});
        await page.waitForTimeout(1500);
        if (v.after) await v.after(page);
        await page.addStyleTag({ content: WIDE_FONT });
        await settle(page, v.settleMs ?? 300);
        const again: Violation[] = await page.evaluate(auditDom);
        if (again.some((x) => x.item === g.item && x.key === g.key)) {
          still = true;
          break;
        }
      }
      if (!still) groups.delete(gk);
    }
    const rows = [...groups.values()].map((g) => ({ page: v.name, item: g.item, key: g.key, widths: g.widths.join(", "), max: Math.max(...g.vals.map(Math.abs)), count: g.widths.length }));
    if (LIST) {
      mkdirSync(OUT, { recursive: true });
      writeFileSync(`${OUT}/list-${v.name}.json`, JSON.stringify(rows, null, 1));
      return;
    }
    expect(rows.map((r) => `${r.item} ${r.key} · ${r.widths}px · 최대 ${r.max}`), `${v.name} 270 · 390 넘침`).toEqual([]);
  });
}

// e — 동적 변화: 스크롤로 구역이 화면에 들어오는 동안 문서 높이 · 구역 위치가 변하지 않음(첫 페이지 section.today 435 → 984 같은 것)
for (const v of VARIANTS.filter((x) => !ONLY || ONLY.test(x.name))) {
  test(`${v.name} · e 스크롤로 들어올 때 높이 · 구역 위치 변화 없음 (270 · 390 · 1280)`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.addInitScript(() => {
      try {
        localStorage.setItem("flapfx:intro-off", "1");
      } catch {}
    });
    await v.prep?.(page);
    const rows: string[] = [];
    for (const w of [270, 390, 1280]) {
      // 폭마다 그 폭에서 새로 열어 잼(폭을 바꾸며 다시 맞추는 지연 흐름과 섞이지 않게 · 사용자는 한 폭에서 열어 스크롤함)
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(v.path, { waitUntil: "load" });
      await page.waitForLoadState("networkidle").catch(() => {});
      await page.waitForTimeout(800);
      // 글꼴 로딩 중(document.fonts.status=loading) 첫 그림 전 제목 줄 수 변화는 실패가 아니라 기록 밖(lead 결정 · 막는 방법이 빈 띠 · 기기별 값 · 브랜드 글꼴 손실 중 하나) — 글꼴이 준비된 뒤 값끼리 비교
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      if (v.after) await v.after(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await settle(page);
      const snap = () =>
        page.evaluate(() => ({
          h: document.documentElement.scrollHeight,
          tops: [...document.querySelectorAll("main section, main > div > section")].map((s) => Math.round(s.getBoundingClientRect().top + window.scrollY)),
        }));
      const before = await snap();
      const total = before.h;
      for (let y = 0; y < total; y += 450) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(140);
      }
      await page.waitForTimeout(900);
      await page.evaluate(() => window.scrollTo(0, 0));
      await settle(page);
      const after = await snap();
      if (Math.abs(after.h - before.h) > 1) rows.push(`${w}px 문서 높이 ${before.h} → ${after.h}`);
      before.tops.forEach((t, i) => {
        if (after.tops[i] !== undefined && Math.abs(after.tops[i] - t) > 1) rows.push(`${w}px 구역 ${i} 위치 ${t} → ${after.tops[i]}`);
      });
    }
    if (LIST) {
      mkdirSync(OUT, { recursive: true });
      writeFileSync(`${OUT}/list-e-${v.name}.json`, JSON.stringify(rows.map((r) => ({ page: v.name, item: "e", key: r })), null, 1));
      return;
    }
    expect(rows, `${v.name} 스크롤 전후 높이 · 위치`).toEqual([]);
  });
}
