// 작업 0365: 통화 상세(/currencies/XXX)에서는 이 표를 뺌 → 표 검사는 /currencies 목록 페이지에서 (이 페이지의 표는 그대로)
// 작업 0260 — 통화 "둘러보기"를 카드 22장에서 표로 (테스트 먼저 · 구현 전에는 FAIL 이 정상) · 기준: handoff.md "고치면" · 시안 32번 B안
//
// 화면에 다는 표시(builder 가 다는 것) — data-testid="currency-list"(기존 · 둘러보기 구간) 안:
//   nav[aria-label="통화 목록"] 안에 "currency-col"(단 · 넓은 화면 두 개 나란히 · 휴대폰은 위아래로 쌓여 한 단처럼) 둘
//   단마다 "currency-head"(머리 줄 · 글 "통화" · "오늘 환율" · "90일 최고보다" · 휴대폰에서는 둘째 단 머리를 숨겨도 됨) + ul > li(줄 하나) — 줄 = li[data-testid="currency-row"] 안에 줄 전체가 링크인 a[href="/currencies/코드"]
//   줄 안: "currency-name"(이름 · 굵게) 이 "currency-code"(통화 코드 · 넓은 화면에서만 보임)보다 DOM 에서 앞 · "currency-rate"(오늘 환율 글 · 숫자 + 원) · "currency-drop"(90일 최고보다 글: "−11.8%" · "최고" · "—") · "currency-bar"(막대 · 넓은 화면에서만 보임 · 길이 = 내린 폭)
//   줄(li)에 data-drop = 내린 폭 분수(예 "-0.118") · "top"(최고) · "none"(기록 없음) — 순서 · 막대 비교에 씀
//   a 의 aria-label 에 이름 · 환율 · 내린 폭(숫자 줄만)이 들어감 · 지금 보는 통화 줄은 a[aria-current="page"]
// 자료는 빌드한 사이트가 받은 신호 응답에 의존 — 옛 응답(max 없음)이면 모든 줄이 "—" 일 수 있어 순서 · 막대 검사는 숫자 줄이 둘 이상일 때만
import { type Locator, type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const list = (page: Page) => tid(page, "currency-list");
const isWide = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;
const rows = (page: Page) => list(page).locator('li[data-testid="currency-row"]');
const box = async (loc: Locator) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("화면에 없음");
  return b;
};
const drops = async (page: Page) => (await rows(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-drop") ?? ""))).map((d) => (d === "top" || d === "none" || d === "" ? d : Number(d)));

test.describe("통화 둘러보기 표 (작업 0260)", () => {

  test("많이 내린 순서 — 내린 폭이 큰 줄이 위 · 최고 · 기록 없음은 뒤 (두 단이면 첫 단 위에서 둘째 단 아래로 이어서)", async ({ page }) => {
    await page.goto("/currencies");
    const d = await drops(page);
    const nums = d.filter((x): x is number => typeof x === "number");
    test.skip(nums.length < 2, "90일 최고가 실린 신호 응답이 아직 없음(옛 응답) · 숫자 줄이 둘 미만");
    // 화면 읽는 순서(DOM 순서)가 곧 내린 순: 숫자(작을수록 위) → 최고 → 기록 없음
    const rank = (x: number | string) => (typeof x === "number" ? 0 : x === "top" ? 1 : 2);
    for (let i = 1; i < d.length; i++) {
      expect(rank(d[i]), `${i}번째 → ${i + 1}번째 종류 순서`).toBeGreaterThanOrEqual(rank(d[i - 1]));
      if (typeof d[i] === "number" && typeof d[i - 1] === "number") expect(d[i] as number, `${i + 1}번째가 더 많이 내리지 않음`).toBeGreaterThanOrEqual(d[i - 1] as number);
    }
    await expect(rows(page).first().locator('[data-testid="currency-drop"]')).toHaveText(/^−\d+\.\d%$/);
  });

  test("막대는 넓은 화면에서만 · 길이는 내린 폭에 비례(가장 많이 내린 통화가 꽉 참) · 휴대폰은 숫자만", async ({ page }) => {
    await page.goto("/currencies");
    const bars = list(page).locator('[data-testid="currency-bar"]');
    if (!isWide(page)) {
      const n = await bars.count();
      for (let i = 0; i < n; i++) await expect(bars.nth(i), "휴대폰에는 막대 없음").toBeHidden();
      return;
    }
    const d = await drops(page);
    const nums = d.map((x, i) => ({ x, i })).filter((o): o is { x: number; i: number } => typeof o.x === "number");
    test.skip(nums.length < 2, "숫자 줄이 둘 미만");
    const widths = await Promise.all(nums.map(async (o) => (await box(rows(page).nth(o.i).locator('[data-testid="currency-bar"]'))).width));
    const depth = nums.map((o) => -o.x);
    const maxDepth = Math.max(...depth);
    const maxW = Math.max(...widths);
    expect(maxW, "막대가 보임").toBeGreaterThan(8);
    for (let k = 0; k < nums.length; k++) expect(Math.abs(widths[k] / maxW - depth[k] / maxDepth), `${nums[k].i + 1}번째 줄 막대 길이 비율`).toBeLessThanOrEqual(0.04);
    // 가장 많이 내린 줄이 가장 긴 막대
    expect(widths[depth.indexOf(maxDepth)]).toBeGreaterThanOrEqual(maxW - 1);
    // 막대가 칸 밖으로 안 나감
    const rb = await box(rows(page).nth(nums[0].i));
    const bb = await box(rows(page).nth(nums[0].i).locator('[data-testid="currency-bar"]'));
    expect(bb.x + bb.width).toBeLessThanOrEqual(rb.x + rb.width + 1);
    // 통화 코드는 넓은 화면에서만 보임
    await expect(rows(page).first().locator('[data-testid="currency-code"]')).toBeVisible();
  });

  test("지금 보는 통화 줄은 표시됨(aria-current) · 줄을 누르면 그 통화 상세로", async ({ page }) => {
    await page.goto("/currencies");
    const current = list(page).locator('a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute("href", "/currencies/USD");
    const jpy = list(page).locator('a[href="/currencies/JPY"]');
    await jpy.scrollIntoViewIfNeeded();
    await jpy.click();
    await page.waitForURL(/\/currencies\/JPY/);
    await expect(list(page), "통화 상세에는 표가 없음(작업 0365) · 지금 통화 표시는 사이드바 목록에서").toHaveCount(0);
    await expect(tid(page, "currency-side-list").locator('a[aria-current="page"]')).toHaveAttribute("href", /\/currencies\/JPY\/?$/);
  });

  test("화면 낭독 이름에 이름 · 환율과 내린 폭이 들어감 @wide", async ({ page }) => {
    await page.goto("/currencies");
    const n = await rows(page).count();
    let numeric = 0;
    for (let i = 0; i < Math.min(n, 22); i++) {
      const row = rows(page).nth(i);
      const name = (await row.locator('[data-testid="currency-name"]').innerText()).trim();
      const rate = (await row.locator('[data-testid="currency-rate"]').innerText()).replace(/\s+/g, "");
      const drop = (await row.locator('[data-testid="currency-drop"]').innerText()).trim();
      // 작업 0471: aria-label 없이 줄 안 글로 이름이 만들어짐 — 계산된 접근 이름으로 확인
      const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const link = row.locator("a");
      await expect(link, `${i + 1}번째 줄 낭독 이름에 이름`).toHaveAccessibleName(new RegExp(esc(name.split(/\s/)[0])));
      await expect(link, "환율").toHaveAccessibleName(new RegExp(esc(rate.replace("원", ""))));
      if (/^[−0]/.test(drop) || drop === "최고") { await expect(link, "내린 폭").toHaveAccessibleName(new RegExp(esc(drop))); numeric++; }
    }
    test.skip(numeric === 0, "내린 폭이 있는 줄이 없음(옛 응답)");
  });

  test("통화 목록 페이지에도 같은 표 · 카드 테두리 격자는 없음 @critical", async ({ page }) => {
    await page.goto("/currencies");
    await expect(list(page)).toContainText("둘러보기");
    await expect(list(page).locator('[data-testid="currency-col"]')).toHaveCount(2);
    expect(await rows(page).count()).toBeGreaterThan(3);
    // 줄마다 테두리 상자(카드)가 아님 — 줄 링크에 2px 테두리가 없음
    const borders = await rows(page).locator("a").evaluateAll((els) => els.slice(0, 5).map((e) => getComputedStyle(e).borderTopWidth));
    for (const b of borders) expect(parseFloat(b), "줄 링크 테두리").toBeLessThan(1);
  });
});
