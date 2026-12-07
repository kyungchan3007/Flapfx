// 작업 0219 그래프 2D(시안 F) — 통화 상세 '1년 흐름' 그래프 e2e · 테스트 먼저
//   기준 캡처: .tmp/redesign-1118/F/shots/currency-1280.png · currency-390.png
//   그래프 DOM 계약은 e2e/chart-helpers.ts 맨 위 주석(0216 공통 부품) + 기준선: [data-testid="chart-ref"](점선 line) + [data-testid="chart-ref-label"](꼬리표 글 "1년 평균 1,447.1원" — 기간 이름 + 평균)
//   선 하나: rate(매매기준율 · 면 있음 · 최고(빨강) · 최저(남색) 점) · 끝 "오늘" 큰 말풍선 = 마지막 날 실제 값 · 평균 점선 꼬리표
//   배치는 그대로: 왼쪽 큰 제목 · 오른쪽 기간 알약 묶음 · 가로 전체 그래프 (year-flow > period-chart)
import { type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";
import { firstAbove, firstDone, reveal, scrollJustBelow, scrollTo, startRecording, stopRecording, tid } from "./chart-helpers";
const chartOf = (page: Page) => tid(page, "year-flow").locator('[data-testid="line-chart"]');
const endValue = (chart: ReturnType<typeof chartOf>) => chart.locator('[data-testid="chart-end"][data-series="rate"] [data-testid="chart-end-value"]');

test.describe("통화 상세 1년 흐름 — 풍성한 2D (작업 0219 · 시안 F)", () => {

  test("화면에 들어오기 전엔 시작 안 함(idle · 0) → 들어오면 재생 → 끝나면 done", async ({ page }) => {
    await page.goto("/currencies/USD");
    const chart = chartOf(page);
    await scrollJustBelow(page, chart);
    await page.waitForTimeout(1500);
    await expect(chart).toHaveAttribute("data-state", "idle");
    expect(await reveal(chart.locator('[data-testid="chart-line"]'))).toBe(0);
    expect(await reveal(chart.locator('[data-testid="chart-end-bubble"]'))).toBe(0);
    await scrollTo(page, chart);
    await expect(chart).toHaveAttribute("data-state", "done", { timeout: 8000 });
  });

  test("순서 — 눈금 → 선 왼쪽부터 → 최고/최저 점 → 색 면 → 끝 점 → 말풍선 → 숫자 카운트업", async ({ page }) => {
    await page.goto("/currencies/USD");
    const chart = chartOf(page);
    await scrollJustBelow(page, chart);
    await page.waitForTimeout(500);
    const sel = {
      grid: '[data-testid="chart-grid"]',
      line: '[data-testid="chart-line"]',
      mark: '[data-testid="chart-mark"][data-kind="max"]',
      area: '[data-testid="chart-area"]',
      dot: '[data-testid="chart-end-dot"]',
      bubble: '[data-testid="chart-end-bubble"]',
      count: '[data-testid="chart-end-value"]',
    };
    await startRecording(page, sel);
    await scrollTo(page, chart);
    await page.waitForTimeout(5500);
    const fr = await stopRecording(page);
    const at = Object.fromEntries(Object.keys(sel).map((k) => [k, firstAbove(fr, k)])) as Record<keyof typeof sel, number>;
    for (const [k, v] of Object.entries(at)) expect(v, `${k} 이(가) 끝내 안 나타남`).toBeDefined();
    expect(at.grid, "눈금이 선보다 먼저").toBeLessThan(at.line);
    expect(at.line, "선이 점보다 먼저").toBeLessThanOrEqual(at.mark);
    expect(at.mark, "점이 끝 점보다 먼저").toBeLessThan(at.dot);
    expect(at.area, "면이 선 시작보다 뒤").toBeGreaterThan(at.line);
    expect(at.dot, "끝 점이 말풍선보다 먼저").toBeLessThanOrEqual(at.bubble + 1);
    expect(at.bubble, "말풍선이 카운트업보다 먼저").toBeLessThanOrEqual(at.count + 1);
    const lineVals = fr.map((f) => f.v.line).filter((v) => !Number.isNaN(v));
    expect(lineVals.some((v) => v > 0.2 && v < 0.8), "선이 서서히 그려짐").toBe(true);
    for (let i = 1; i < lineVals.length; i++) expect(lineVals[i]).toBeGreaterThanOrEqual(lineVals[i - 1] - 1e-6);
    expect(firstDone(fr, "area") ?? 0, "면이 선보다 먼저 완성").toBeGreaterThanOrEqual(firstDone(fr, "line") as number);
  });

  test("끝 '오늘' 숫자는 카운트업 — 도중 값은 최종과 다르고 끝나면 같음 @wide", async ({ page }) => {
    await page.goto("/currencies/USD");
    const chart = chartOf(page);
    await scrollJustBelow(page, chart);
    const final = (await endValue(chart).getAttribute("data-final"))!;
    await page.evaluate(() => {
      const w = window as unknown as { __txt: string[] };
      w.__txt = [];
      const el = document.querySelector('[data-testid="chart-end-value"]') as Element;
      const tick = () => {
        const t = el.textContent ?? "";
        if (w.__txt[w.__txt.length - 1] !== t) w.__txt.push(t);
        requestAnimationFrame(tick);
      };
      tick();
    });
    await scrollTo(page, chart);
    await page.waitForTimeout(5500);
    const txts = await page.evaluate(() => (window as unknown as { __txt: string[] }).__txt);
    expect(txts.length, "숫자가 바뀐 횟수").toBeGreaterThan(3);
    expect(txts[txts.length - 1].trim()).toBe(final.trim());
    expect(txts.slice(0, -1).some((t) => t.trim() !== final.trim())).toBe(true);
  });

  test("한 번만 — 위로 올라갔다 다시 와도 다시 그리지 않음", async ({ page }) => {
    await page.goto("/currencies/USD");
    const chart = chartOf(page);
    // 서버가 그린 첫 그림이 이미 data-state="done"(최종 모양)이라 하이드레이션 전에 "끝남"을 읽으면 안 됨 — 이어받은 뒤(처음 모양으로 돌아감)부터 재생이 끝나기를 기다림 (작업 0242)
    await hydrated(chart);
    await scrollTo(page, chart);
    await expect(chart).toHaveAttribute("data-state", "done", { timeout: 8000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await startRecording(page, { line: '[data-testid="chart-line"]', bubble: '[data-testid="chart-end-bubble"]', grid: '[data-testid="chart-grid"]' });
    await scrollTo(page, chart);
    await page.waitForTimeout(1500);
    const fr = await stopRecording(page);
    for (const f of fr) for (const [k, v] of Object.entries(f.v)) expect(v, `${k} 가 다시 숨음`).toBeGreaterThanOrEqual(0.999);
  });

  test("움직임 줄이기 — 처음부터 최종 모양 (done · 모든 부분 1 · 숫자 최종 값) @wide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/currencies/USD");
    const chart = chartOf(page);
    await startRecording(page, { grid: '[data-testid="chart-grid"]', line: '[data-testid="chart-line"]', bubble: '[data-testid="chart-end-bubble"]' });
    await scrollTo(page, chart);
    await page.waitForTimeout(800);
    const fr = await stopRecording(page);
    for (const f of fr) for (const [k, v] of Object.entries(f.v)) expect(v, `${k} 가 처음부터 1 이 아님`).toBeGreaterThanOrEqual(0.999);
    await expect(chart).toHaveAttribute("data-state", "done");
    expect((await endValue(chart).textContent())?.trim()).toBe((await endValue(chart).getAttribute("data-final"))?.trim());
  });
});
