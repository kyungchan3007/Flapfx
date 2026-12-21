// 작업 0629 (#908) — 지표 목록 한 줄의 순수 함수 (테스트 먼저 · 구현 전에는 FAIL 이 정상) · 파일: features/currencies/fx-drivers/fx-row-view.ts
//   export function driverFact(card: DriverCard): string — legend 가 있으면 " · " 로 이음 · 없으면 fact · 둘 다 없으면 ""
//   export type SparkBar = { x: number; y: number; width: number; height: number; negative: boolean }
//   export function sparkBars(plot: BarPlot): SparkBar[] — 좌표 0 ~ 100 · 칸 폭 = 100 / bars.length · 막대 폭 = 칸의 0.7 · x = i × 칸 폭
//     y · height 는 plot.bars 의 top · height 그대로 · null 은 건너뛰되 다음 막대의 칸은 그대로 · 값이 하나도 없으면 []
import { describe, expect, it } from "vitest";
import { INPUT, NO_POINTS, RATES, TODAY } from "./fx-drivers.fixture";
import { type BarPlot, type DriverCard, fxDriversView } from "./fx-drivers-view";
import { driverFact, sparkBars } from "./fx-row-view";

const view = (input: typeof INPUT | null = INPUT) => fxDriversView(input, RATES, TODAY);
const card = (id: string, input: typeof INPUT | null = INPUT) => view(input).cards.find((c) => c.id === id)!;
const bar = (id: string, input: typeof INPUT | null = INPUT) => card(id, input).plot as BarPlot;

describe("driverFact — 줄 아래 설명", () => {
  it("범례가 있는 카드는 범례를 \" · \" 로 이음", () => {
    const c = card("rate-gap");
    expect(c.legend).toBeDefined();
    expect(driverFact(c)).toBe(c.legend!.join(" · "));
    expect(driverFact(c)).toBe("한국 3% · 미국 3.75%");
    expect(driverFact(card("inflation"))).toContain(" · ");
  });
  it("범례가 없으면 fact (막대 카드의 \"10월 · 1년 전 …\")", () => {
    const c = card("current-account");
    expect(c.legend).toBeUndefined();
    expect(driverFact(c)).toBe(c.fact);
    expect(driverFact(c)).toMatch(/^\d+월 · 1년 전/);
  });
  it("지표를 받지 못해도 줄 글이 있음 (미수신 · 받지 못함 — 숫자를 지어내지 않음)", () => {
    for (const c of view(null).cards) expect(driverFact(c).length, c.id).toBeGreaterThan(0);
    expect(driverFact(card("current-account", NO_POINTS))).toBe("미수신");
  });
  it("범례도 fact 도 없으면 빈 글", () => {
    const bare = { ...card("current-account"), fact: undefined, legend: undefined } as DriverCard;
    expect(driverFact(bare)).toBe("");
  });
});

describe("sparkBars — 작은 그래프 막대 (0 ~ 100 상자)", () => {
  it("양수만 — 칸 폭 100 ÷ 칸 수 · 막대 폭은 칸의 0.7 · x 는 i × 칸 폭 · y · height 는 큰 그래프 그대로", () => {
    const plot = bar("current-account");
    const n = plot.bars.length;
    const bars = sparkBars(plot);
    expect(bars).toHaveLength(plot.bars.filter((b) => b !== null).length);
    bars.forEach((b, i) => {
      const src = plot.bars[i]!;
      expect(b.x).toBeCloseTo((i * 100) / n, 6);
      expect(b.width).toBeCloseTo((100 / n) * 0.7, 6);
      expect(b.y).toBe(src.top);
      expect(b.height).toBe(src.height);
      expect(b.negative).toBe(false);
    });
  });
  it("음수가 섞이면 negative 가 켜지고 y · height 는 0 기준 위아래 그대로", () => {
    const plot = bar("foreign-portfolio");
    const bars = sparkBars(plot);
    const negatives = plot.bars.filter((b) => b?.negative).length;
    expect(negatives).toBeGreaterThan(0);
    expect(bars.filter((b) => b.negative)).toHaveLength(negatives);
    for (const [i, b] of bars.entries()) expect([b.y, b.height, b.negative]).toEqual([plot.bars[i]!.top, plot.bars[i]!.height, plot.bars[i]!.negative]);
  });
  it("값이 없는 칸(null)은 건너뛰되 다음 막대의 칸은 그대로", () => {
    const holey: BarPlot = {
      ...bar("current-account"),
      bars: [{ top: 10, height: 20, negative: false }, null, { top: 40, height: 5, negative: true }, null],
    };
    const bars = sparkBars(holey);
    expect(bars).toHaveLength(2);
    expect(bars[0]).toMatchObject({ x: 0, y: 10, height: 20, negative: false });
    expect(bars[0]!.width).toBeCloseTo(17.5, 6);
    expect(bars[1]!.x).toBeCloseTo(50, 6); // 셋째 칸 = 2 × 25
    expect(bars[1]).toMatchObject({ y: 40, height: 5, negative: true });
  });
  it("값이 하나도 없으면 빈 배열 (터지지 않음)", () => {
    expect(sparkBars(bar("current-account", NO_POINTS))).toEqual([]);
    expect(sparkBars(bar("foreign-portfolio", null))).toEqual([]);
  });
  it("받은 plot 을 바꾸지 않음", () => {
    const plot = bar("foreign-portfolio");
    const copy = JSON.parse(JSON.stringify(plot));
    sparkBars(plot);
    expect(plot).toEqual(copy);
  });
});
