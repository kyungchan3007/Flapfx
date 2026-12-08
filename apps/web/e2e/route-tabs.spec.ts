// 작업 0360 — 여행 물가 "나라별 물가 노선" 탭 · 내 여행지 e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요구: 탭(물가 차이 큰 곳 기본 · 많이 가는 곳 · 동남아 · 유럽) · 한국은 늘 기준역 · 탭을 바꾸면 핀 · 칩이 다시 나타나고 비행기가 새 노선 첫 정거장으로 · 자 눈금 범위가 노선에 맞게 · 고른 탭은 브라우저에만 기억 ·
//         내 여행지(usePickedTrip)는 노선에 자동으로(없으면 정거장으로 더하고 노란 테두리 + "내 여행지" 꼬리표 · 비행기와 카드가 그 나라로) · 칩 ✕ 로 그 노선에서만 빼기 · 카드 "{나라} 자세히 보기 ›"(지금은 나라 페이지 링크) · 서버 첫 그림은 기본 노선 · 세 폭 1440 · 900 · 375
//   움직임 모양(핀 · 칩 차례로 · 비행기 날아감 곡선)은 @design 이라 여기서 보지 않음 — 끝난 모양 · 움직임 줄이기만
//   기존 표시 그대로: route-section · route-stops · route-stop(data-country · data-value · data-active) · route-ruler · route-pin · route-kr-tag · route-plane · route-card · route-card-name · route-card-link
//   휴대폰(760px 이하 · lead 결정 B): 가로 자 · 핀 · 비행기 · 칩 대신 작업 0283 세로 노선(route-list · route-row-item · route-row · route-row-plane)을 그대로 쓰고, 탭 줄이 그 위에 있음
//     세로 노선의 골라진 정거장 = 펼쳐진 줄(aria-expanded="true" · 하나) · 세로 노선 쪽 새 표시: route-row-item 에 data-mine="true"(내 여행지) · 그 li 안(단추 밖)에 route-mine-tag · route-mine-remove ·
//     route-row 에 data-name · 펼친 칸 안에 route-card-detail("{나라} 자세히 보기 ›" · 한국 줄에는 없음)
//   builder 가 새로 다는 표시(data-testid)
//     route-tabs        탭 줄 (role="tablist" · aria-label "노선 고르기") · 노선 구간 안
//     route-tab         탭 하나 (role="tab" · aria-selected · data-tab = spread | popular | sea | eu · 글 = 탭 이름 그대로 · 작업 0496: "기본" 글은 뺌(시안 ⑥ · 탭 2 × 2 한 줄 버튼))
//     route-note        탭 설명 한 줄
//     route-stop 에 더함  data-name(나라 이름) · data-mine="true"(내 여행지일 때만) · 안에 route-mine-tag(글 "내 여행지") · route-mine-remove(버튼 · 글 ✕ · aria-label "이 노선에서 빼기")
//     route-pin 에 더함   data-country · data-mine="true"
//     route-card-detail 카드 안 링크 "{나라} 자세히 보기 ›" (한국 카드에는 없음) · href = 나라 페이지(/prices/XXX · 사이드바는 작업 0361)
import { type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const tab = (page: Page, id: string) => page.locator(`[data-testid="route-tab"][data-tab="${id}"]`);
const EU = ["ESP", "ITA", "FRA", "DEU", "GBR", "CHE"]; // docs/domain/travel-price.md 순위 순서

type St = { country: string; value: number; name: string; active: boolean; mine: boolean };
/** 휴대폰 폭(760 이하)이면 세로 노선 · 아니면 가로 노선 */
const compact = (page: Page) => (page.viewportSize()?.width ?? 0) <= 760;
const stops = (page: Page): Promise<St[]> =>
  compact(page)
    ? tid(page, "route-row-item").evaluateAll((els) =>
        els.map((li) => {
          const row = li.querySelector('[data-testid="route-row"]');
          return { country: li.getAttribute("data-country") ?? "", value: Number(row?.getAttribute("data-value")), name: row?.getAttribute("data-name") ?? "", active: row?.getAttribute("aria-expanded") === "true", mine: li.getAttribute("data-mine") === "true" };
        }),
      )
    : tid(page, "route-stop").evaluateAll((els) => els.map((e) => ({ country: e.getAttribute("data-country") ?? "", value: Number(e.getAttribute("data-value")), name: e.getAttribute("data-name") ?? "", active: e.getAttribute("data-active") === "true", mine: e.getAttribute("data-mine") === "true" })));
/** 내 여행지 정거장(가로 = 칩 · 세로 = li) */
const mineEl = (page: Page) => (compact(page) ? page.locator('[data-testid="route-row-item"][data-mine="true"]') : page.locator('[data-testid="route-stop"][data-mine="true"]'));
const box = async (loc: ReturnType<Page["locator"]>) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("화면에 없음");
  return b;
};
const PICK = (country: string, city: string) => JSON.stringify({ v: 1, country, city, budget: 1_000_000 });
const withPicked = (page: Page, country: string, city: string) => page.addInitScript(([k, v]) => localStorage.setItem(k, v), ["flapfx:picked", PICK(country, city)]);

/** 열고 하이드레이션까지 기다림 · 움직임 줄이기로 끝난 모양을 잼(움직임 모양은 @design) */
async function open(page: Page, o: { reduce?: boolean } = {}) {
  if (o.reduce !== false) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/prices");
  await expect(tid(page, "route-tabs")).toBeVisible();
  await hydrated(tab(page, "spread"));
}
const choose = async (page: Page, id: string) => {
  await tab(page, id).click();
  await expect(tab(page, id)).toHaveAttribute("aria-selected", "true");
};
/** 정거장(한국 포함) 위치의 자 위 가운데 x */
async function stopX(page: Page, country: string) {
  const el = country === "KR" ? tid(page, "route-kr-tag") : page.locator(`[data-testid="route-pin"][data-country="${country}"]`);
  const b = await box(el.first());
  return b.x + b.width / 2;
}
const planeX = async (page: Page) => {
  const b = await box(tid(page, "route-plane"));
  return b.x + b.width / 2;
};

test.describe("내 여행지 (작업 0360)", () => {
  test("고른 나라가 노선에 없으면 정거장으로 더하고 노란 테두리 + '내 여행지' 꼬리표 · 비행기와 카드가 그 나라로 (유럽 노선에 일본)", async ({ page }) => {
    await withPicked(page, "JPN", "도쿄");
    await open(page);
    await choose(page, "eu");
    const s = await stops(page);
    const mine = s.filter((x) => x.mine);
    expect(mine.map((x) => x.country)).toEqual(["JPN"]);
    expect(s.map((x) => x.country).filter((c) => c !== "KR" && c !== "JPN").every((c) => EU.includes(c))).toBe(true);
    expect(mine[0].active, "비행기와 카드가 내 여행지로(휴대폰은 그 줄이 펼쳐짐)").toBe(true);
    await expect(mineEl(page).locator('[data-testid="route-mine-tag"]')).toHaveText("내 여행지");
    if (compact(page)) {
      await expect(tid(page, "route-row-plane")).toHaveAttribute("data-plane", String(s.findIndex((x) => x.mine)));
      return;
    }
    await expect(tid(page, "route-card-name")).toContainText("일본");
    await expect.poll(async () => Math.abs((await planeX(page)) - (await stopX(page, "JPN")))).toBeLessThan(8);
    await expect(page.locator('[data-testid="route-pin"][data-mine="true"]')).toHaveCount(1);
    // 노란 테두리: 굵기 2px 이상 · 다른 칩의 테두리 색과 다름
    const chip = mineEl(page);
    const border = (l: ReturnType<Page["locator"]>) => l.evaluate((el) => { const c = getComputedStyle(el); return { w: parseFloat(c.borderTopWidth), color: c.borderTopColor }; });
    const mb = await border(chip);
    const ob = await border(page.locator('[data-testid="route-stop"]:not([data-mine="true"])').first());
    expect(mb.w).toBeGreaterThanOrEqual(2);
    expect(mb.color).not.toBe(ob.color);
  });
});

test.describe("움직임 줄이기 (작업 0360)", () => {
  test("탭을 바꾸면 움직임 없이 바로: 누른 직후 진행 중인 움직임(1ms 넘는 것)이 없고 비행기가 제자리", async ({ page }) => {
    await open(page, { reduce: true });
    await choose(page, "eu");
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.effect && Number(a.effect.getComputedTiming().duration) > 1 && a.effect.getComputedTiming().iterations !== Number.POSITIVE_INFINITY && a.playState === "running").length);
    expect(running).toBe(0);
    const active = (await stops(page)).find((x) => x.active)!;
    if (!compact(page)) expect(Math.abs((await planeX(page)) - (await stopX(page, active.country)))).toBeLessThan(8);
  });

  test("움직임 있음: 탭을 바꾸면 3초 안에 핀이 모두 보이고 비행기가 골라진 정거장 위에 섬 (모양은 @design)", async ({ page }) => {
    await open(page, { reduce: false });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await choose(page, "sea");
    const n = (await stops(page)).length - 1;
    if (compact(page)) {
      await expect(tid(page, "route-row")).toHaveCount(n + 1);
      await expect.poll(async () => (await tid(page, "route-row-item").evaluateAll((els) => els.filter((e) => Number(getComputedStyle(e).opacity) > 0.99).length)), { timeout: 3000 }).toBe(n + 1);
      return;
    }
    await expect(tid(page, "route-pin")).toHaveCount(n);
    await expect.poll(async () => (await tid(page, "route-pin").evaluateAll((els) => els.filter((e) => Number(getComputedStyle(e).opacity) > 0).length)), { timeout: 3000 }).toBe(n); // 기존 디자인: 골라진 핀 100% · 지나온 70% · 나머지 45% — 모두 보이면 됨
    const active = (await stops(page)).find((x) => x.active)!;
    await expect.poll(async () => Math.abs((await planeX(page)) - (await stopX(page, active.country))), { timeout: 3000 }).toBeLessThan(8);
  });
});
