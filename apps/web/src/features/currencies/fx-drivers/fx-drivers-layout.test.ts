// 작업 0536 — 그래프 좌표 (0 ~ 100 · 위가 0): 선 · 막대 · 0 기준선 · 눈금 2 ~ 3개 · 빈 칸은 그리지 않음
import { describe, expect, it } from "vitest";
import { barLayout, lineLayout } from "./fx-drivers-layout";

const inRange = (n: number) => Number.isFinite(n) && n >= 0 && n <= 100;
const ticksOk = (ticks: { value: number; y: number }[]) => {
  expect(ticks.length).toBeGreaterThanOrEqual(2);
  expect(ticks.length).toBeLessThanOrEqual(3);
  for (const t of ticks) expect(inRange(t.y), `${t.value}`).toBe(true);
};
const gap = (n: number) => Array.from({ length: n }, () => null);

describe("lineLayout", () => {
  const kr = [2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.75, 2.75, 2.75, 3, 3];
  const us = [4.25, 4.25, 4, 4, 4, 4, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75];

  it("두 선이 같은 눈금 · 큰 값이 위 · 끝 점은 오른쪽 끝", () => {
    const { lines, ticks } = lineLayout([kr, us]);
    expect(lines).toHaveLength(2);
    expect(lines.map((l) => l.end?.x)).toEqual([100, 100]);
    expect(lines[1].end!.y).toBeLessThan(lines[0].end!.y);
    for (const l of lines) {
      expect(l.path.startsWith("M")).toBe(true);
      expect(l.path).not.toMatch(/NaN|Infinity/);
      expect(inRange(l.end!.y)).toBe(true);
    }
    ticksOk(ticks);
  });
  it("빈 칸에서 선을 끊고, 끝 점은 마지막으로 받은 달", () => {
    const [line] = lineLayout([[2, 2, 2, null, 2, 2, 2, 2, 2, 2, 2, 2, 2, null, null]]).lines;
    expect(line.path.match(/M/g)).toHaveLength(2);
    expect(line.end?.x).toBeCloseTo((12 / 14) * 100, 1);
  });
  it("값이 모두 같거나 하나도 없어도 깨지지 않음", () => {
    const flat = lineLayout([Array.from({ length: 15 }, () => 3)]);
    expect(inRange(flat.lines[0].end!.y)).toBe(true);
    ticksOk(flat.ticks);
    const empty = lineLayout([gap(15), gap(15)]);
    expect(empty.lines.map((l) => [l.path, l.end])).toEqual([["", null], ["", null]]);
    for (const t of empty.ticks) expect(inRange(t.y)).toBe(true);
  });
});

describe("barLayout", () => {
  it("양수는 0 선 위 · 음수는 아래 · 빈 칸은 막대 없음", () => {
    const { bars, zero, ticks } = barLayout([20, -40, 10, null, 0]);
    expect(bars).toHaveLength(5);
    expect(inRange(zero)).toBe(true);
    const [up, down, small, none, flat] = bars;
    expect(up!.negative).toBe(false);
    expect(up!.top + up!.height).toBeCloseTo(zero, 5);
    expect(down!.negative).toBe(true);
    expect(down!.top).toBeCloseTo(zero, 5);
    expect(down!.height).toBeCloseTo(up!.height * 2, 5);
    expect(small!.height).toBeCloseTo(up!.height / 2, 5);
    expect(none).toBeNull();
    expect(flat!.height).toBe(0);
    for (const b of [up, down, small]) expect(inRange(b!.top) && inRange(b!.top + b!.height)).toBe(true);
    ticksOk(ticks);
    expect(ticks.find((t) => t.value === 0)?.y).toBeCloseTo(zero, 5);
  });
  it("모두 양수면 0 선이 바닥", () => {
    expect(barLayout([95, 120, null]).zero).toBeCloseTo(100, 5);
  });
  it("값이 하나도 없어도 깨지지 않음", () => {
    const { bars, zero } = barLayout(gap(15));
    expect(bars.every((b) => b === null)).toBe(true);
    expect(inRange(zero)).toBe(true);
  });
});
