// 작업 0617 — 점이 화면 폭보다 많을 때만 줄임 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
import { describe, expect, it } from "vitest";
import { thinRun } from "./thin-points";

type P = { x: number; y: number };
/** x 0 ~ width 에 n 점 */
const run = (n: number, width: number, y: (i: number) => number = (i) => 100 + Math.sin(i / 7) * 40 + ((i * 37) % 11)): P[] => Array.from({ length: n }, (_, i) => ({ x: (i * width) / (n - 1), y: y(i) }));
const extremes = (p: P[]) => [Math.min(...p.map((q) => q.y)), Math.max(...p.map((q) => q.y))];

describe("thinRun — 폭 이하면 그대로", () => {
  it("점 수가 폭보다 적거나 같으면 받은 배열 그대로", () => {
    for (const p of [run(50, 500), run(500, 500)]) expect(thinRun(p)).toBe(p);
  });
  it("빈 배열 · 점 하나는 그대로", () => {
    expect(thinRun([])).toEqual([]);
    expect(thinRun([{ x: 3, y: 4 }])).toEqual([{ x: 3, y: 4 }]);
  });
});

describe("thinRun — 폭보다 많으면 줄임", () => {
  const p = run(3000, 500);
  const out = thinRun(p);
  it("점 수가 폭 + 4 이하", () => {
    expect(out.length).toBeLessThanOrEqual(504);
    expect(out.length).toBeGreaterThan(125);
  });
  it("폭보다 하나만 많아도 줄임", () => {
    expect(thinRun(run(502, 500)).length).toBeLessThan(502);
  });
  it("처음 · 끝 · 가장 높은 · 가장 낮은 값이 남음", () => {
    expect(out[0]).toBe(p[0]);
    expect(out.at(-1)).toBe(p.at(-1));
    expect(extremes(out)).toEqual(extremes(p));
  });
  it("남은 점은 모두 원본의 점 · 원래 순서 · 중복 없음", () => {
    const at = out.map((q) => p.indexOf(q));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect(at).toEqual([...new Set(at)].sort((a, b) => a - b));
  });
  it("원본을 바꾸지 않음", () => {
    expect(p).toHaveLength(3000);
  });
  it("칸 안의 튀는 값 하나가 위 · 아래 모두 남음", () => {
    const spikes = run(3000, 500, (i) => (i === 1234 ? -900 : i === 2001 ? 900 : 100));
    const kept = thinRun(spikes);
    expect(kept).toContain(spikes[1234]);
    expect(kept).toContain(spikes[2001]);
  });
  it("같은 값이면 먼저 나온 점", () => {
    // x 는 0 부터 1px 에 4점 — 8~12px 칸 안에 같은 최고값 둘(칸의 처음 · 끝이 아님)
    const tie = Array.from({ length: 401 }, (_, i) => ({ x: i / 4, y: i === 36 || i === 40 ? 500 : 100 }));
    const kept = thinRun(tie);
    expect(kept).toContain(tie[36]);
    expect(kept).not.toContain(tie[40]);
  });
  it("모두 같은 값이면 칸마다 처음 · 끝만", () => {
    const flat = thinRun(run(3000, 500, () => 100));
    expect(flat.length).toBeLessThanOrEqual(2 * (500 / 4 + 1));
    expect(new Set(flat).size).toBe(flat.length);
  });
});
