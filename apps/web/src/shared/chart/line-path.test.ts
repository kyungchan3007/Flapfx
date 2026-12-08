// 작업 0517 — 선 경로 공통 함수 (0516 작은 선 · 0517 좁은 화면 흐름이 함께 씀)
import { describe, expect, it } from "vitest";
import { linePath } from "./line-path";

const box = { width: 100, height: 36 };
const at = (vs: number[]) => vs.map((v, x) => ({ x, v }));

describe("linePath", () => {
  it("상자 폭 · 높이에 맞춰 경로와 점 좌표를 만듦 (큰 값이 위)", () => {
    const r = linePath(at([0, 10, 5]), box);
    expect(r.path).toBe("M0,36L50,0L100,18");
    expect(r.dots).toEqual([{ x: 0, y: 36 }, { x: 50, y: 0 }, { x: 100, y: 18 }]);
    expect(r.yOf(5)).toBe(18);
  });
  it("가로 자리는 x 간격을 따름", () => {
    expect(linePath([{ x: 10, v: 0 }, { x: 11, v: 1 }, { x: 14, v: 0 }], box).dots.map((d) => d.x)).toEqual([0, 25, 100]);
  });
  it("padRatio 만큼 위아래를 비움", () => {
    expect(linePath(at([0, 10]), { width: 100, height: 100, padRatio: 0.08 }).path).toBe("M0,92L100,8");
  });
  it("좌표는 소수 첫째 자리", () => {
    expect(linePath(at([0, 1, 2, 3]), box).path).toBe("M0,36L33.3,24L66.7,12L100,0");
  });
  it("값이 모두 같으면 가운데", () => {
    expect(linePath(at([7, 7]), box).path).toBe("M0,18L100,18");
  });
  it("breakGaps 일 때만 빠진 자리에서 끊음", () => {
    const gap = [{ x: 0, v: 0 }, { x: 1, v: 1 }, { x: 3, v: 0 }, { x: 4, v: 1 }];
    expect(linePath(gap, { ...box, breakGaps: true }).path).toBe("M0,36L25,0M75,36L100,0");
    expect(linePath(gap, box).path).toBe("M0,36L25,0L75,36L100,0");
  });
  it("빈 입력은 빈 경로", () => {
    const r = linePath([], box);
    expect(r.path).toBe("");
    expect(r.dots).toEqual([]);
  });
});
