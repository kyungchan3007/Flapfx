// 선 그래프 등장 움직임 — e2e calc-chart · currency-chart · flights-chart · axis-clear 에서 옮김 (작업 0510 · 멈춘 시계)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LineChart } from "@hav/ui/data/line-chart";
import { cloneElement } from "react";
import { expect } from "storybook/test";
import { allowMotion, withClock } from "../_play/clock";

const point = (x: number, v: number) => ({ x, v });
const chart = (
  <LineChart
    aria="월별 지수"
    x={[1, 12]}
    y={{ min: 90, max: 1500, ticks: [{ v: 90, t: "90" }, { v: 700, t: "700" }, { v: 1500, t: "1,500" }] }}
    xTicks={[{ x: 1, label: "1월" }, { x: 6, label: "6월" }, { x: 12, label: "12월" }]}
    series={[
      { id: "price", color: "var(--hav-pin-ink)", area: 0.3, points: [point(1, 98), point(6, 1304), point(12, 712)], end: { label: "수입물가", value: 712.5, digits: 1 } },
      { id: "fx", color: "var(--hav-pin-line)", points: [point(1, 600), point(6, 900), point(12, 1100)], end: { label: "원/달러", value: 1100 } },
    ]}
    marks={[{ series: "price", index: 1, kind: "max", text: "최고 1,304", place: "left", tone: "red" }]}
  />
);

const meta = { title: "범용/data/LineChart 움직임", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj;

const below = () => <div style={{ paddingTop: "calc(100vh + 40px)", paddingBottom: "100vh" }}>{chart}</div>;
const one = (s: string) => document.querySelector<HTMLElement>(s)!;
const root = () => one('[data-testid="line-chart"]');
const PRICE = '[data-testid="chart-series"][data-series="price"]';
const END = '[data-testid="chart-end"][data-series="price"]';
const SEL = {
  grid: '[data-testid="chart-grid"]',
  priceLine: `${PRICE} [data-testid="chart-line"]`,
  fxLine: '[data-testid="chart-series"][data-series="fx"] [data-testid="chart-line"]',
  mark: '[data-testid="chart-mark"]',
  priceArea: `${PRICE} [data-testid="chart-area"]`,
  dot: `${END} [data-testid="chart-end-dot"]`,
  bubble: `${END} [data-testid="chart-end-bubble"]`,
  count: `${END} [data-testid="chart-end-value"]`,
};
type Key = keyof typeof SEL;
const reveals = () => Object.fromEntries(Object.entries(SEL).map(([k, s]) => [k, Number(one(s).getAttribute("data-reveal"))])) as Record<Key, number>;
const endValues = () => [...document.querySelectorAll<SVGElement>('[data-testid="chart-end-value"]')];
const texts = () => endValues().map((e) => e.textContent!.trim());
const finals = () => endValues().map((e) => e.getAttribute("data-final")!.trim());
const show = () => root().scrollIntoView({ block: "center" });

export const Order: Story = {
  name: "들어오기 전 idle · 눈금 → 선 → 점 → 면 → 끝 점 → 말풍선 → 카운트업 · 한 번만",
  beforeEach: allowMotion,
  render: below,
  play: () => withClock(async (clock) => {
    await clock.paint();
    await clock.advance(800);
    await expect(root()).toHaveAttribute("data-state", "idle");
    for (const [k, v] of Object.entries(reveals())) await expect([k, v]).toEqual([k, 0]);

    show();
    await clock.paint();
    await expect(root()).toHaveAttribute("data-state", "playing");
    const frames: Record<Key, number>[] = [];
    const seen: string[][] = endValues().map(() => []);
    await clock.advance(6000, () => {
      frames.push(reveals());
      texts().forEach((t, i) => seen[i].at(-1) !== t && seen[i].push(t));
    }, 32);
    await expect(root()).toHaveAttribute("data-state", "done");

    const first = (k: Key) => frames.findIndex((f) => f[k] > 0.001);
    const done = (k: Key) => frames.findIndex((f) => f[k] >= 0.999);
    for (const k of Object.keys(SEL) as Key[]) await expect([k, first(k) >= 0 && done(k) >= 0]).toEqual([k, true]);
    await expect(first("grid")).toBeLessThan(first("priceLine"));
    await expect(first("priceLine")).toBeLessThan(first("fxLine"));
    await expect(first("priceLine")).toBeLessThan(first("mark"));
    await expect(first("priceArea")).toBeGreaterThan(first("priceLine"));
    await expect(done("priceArea")).toBeGreaterThanOrEqual(done("priceLine"));
    await expect(first("priceLine")).toBeLessThan(first("dot"));
    await expect(first("mark")).toBeLessThan(first("dot"));
    await expect(first("dot")).toBeLessThanOrEqual(first("bubble") + 1);
    await expect(first("bubble")).toBeLessThanOrEqual(first("count") + 1);
    const line = frames.map((f) => f.priceLine);
    await expect(line.some((v) => v > 0.2 && v < 0.8)).toBe(true);
    await expect(line.every((v, i) => i === 0 || v >= line[i - 1] - 1e-6)).toBe(true);

    // 끝 숫자 둘은 카운트업 — 도중 값은 최종과 다르고 끝나면 같음
    await expect(seen).toHaveLength(2);
    for (const [i, list] of seen.entries()) {
      await expect(list.length).toBeGreaterThan(3);
      await expect(list.at(-1)).toBe(finals()[i]);
      await expect(list.slice(0, -1).some((t) => t !== finals()[i])).toBe(true);
    }
    // 눈금 글 — 끝난 뒤 부모까지 곱한 투명도 1 · 색이 비어 있지 않음
    const axis = [...document.querySelectorAll('[data-testid="chart-axis"] text, [data-testid="chart-xtick"]')];
    await expect(axis.length).toBeGreaterThan(0);
    for (const el of axis) {
      let o = 1;
      for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      await expect(o).toBe(1);
      await expect(getComputedStyle(el).fill).not.toMatch(/^(none|transparent|rgba\(0, 0, 0, 0\))$/);
    }

    // 위로 갔다 다시 와도 다시 그리지 않음
    window.scrollTo(0, 0);
    await clock.paint();
    show();
    await clock.paint();
    await clock.advance(1500, () => {
      for (const v of Object.values(reveals())) if (v < 0.999) throw new Error("다시 숨음");
    }, 32);
    await expect(root()).toHaveAttribute("data-state", "done");
  }),
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 처음부터 최종 모양",
  render: below,
  play: async () => {
    await expect(root()).toHaveAttribute("data-state", "done");
    show();
    for (const [k, v] of Object.entries(reveals())) await expect([k, v]).toEqual([k, 1]);
    await expect(texts()).toEqual(finals());
  },
};

// 작업 0617 — still 이면 화면에 들어오기 전부터 최종 모양 (움직이는 브라우저에서도)
export const Still: Story = {
  name: "still — 처음부터 최종 모양",
  beforeEach: allowMotion,
  render: () => <div style={{ paddingTop: "calc(100vh + 40px)" }}>{cloneElement(chart, { still: true })}</div>,
  play: () => withClock(async (clock) => {
    await clock.paint();
    for (let i = 0; i < 3; i++) {
      await expect(root()).toHaveAttribute("data-state", "done");
      for (const [k, v] of Object.entries(reveals())) await expect([k, v]).toEqual([k, 1]);
      await expect(texts()).toEqual(finals());
      show();
      await clock.paint();
      await clock.advance(200);
    }
  }),
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Order1280: Story = { ...Order, name: "들어오기 전 idle · 눈금 → 선 → 점 → 면 → 끝 점 → 말풍선 → 카운트업 · 한 번만 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
