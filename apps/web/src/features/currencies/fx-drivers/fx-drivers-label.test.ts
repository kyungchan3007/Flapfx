// 작업 0595 — 선 카드 끝 라벨은 그 달 뒤로 이어지는 선과 겹치지 않음 (뒤 선이 내려감 · 올라감 · 평평함)
//   좌표는 0~100(%) · 그래프 높이 140px · 라벨 = 점 오른쪽 0.5rem 부터 · 글자 상자 약 30×12px
import { describe, expect, it } from "vitest";
import { INPUT, RATES, TODAY } from "./fx-drivers.fixture";
import { type LinePlot, fxDriversView } from "./fx-drivers-view";

const month = (i: number) => new Date(Date.UTC(2024, 9 + i, 1)).toISOString().slice(0, 7); // 0 = 2024-10
/** 첫 12개월은 100, 그 뒤는 전년 대비가 rates(%) 가 되는 지수 */
const cpi = (rates: number[]) => {
  const values = Array.from({ length: 12 }, () => 100);
  for (const [i, r] of rates.entries()) values.push(values[i]! * (1 + r / 100));
  return values.map((value, i) => ({ period: month(i), value }));
};
// 2025-10 ~ 2026-09 (두 나라 모두 있는 마지막 달) — 한국은 그 뒤 두 달이 더 있음
const KR = [2.0, 2.0, 2.2, 2.6, 3.1, 3.2, 2.8, 3.1, 3.0, 2.9, 3.0, 2.9];
const US = [2.4, 2.4, 3.3, 3.8, 4.3, 3.5, 3.4, 3.4, 3.5, 3.6, 3.5, 3.7];

const plot = (after: number[]) => {
  const view = fxDriversView({ ...INPUT, krCpi: cpi([...KR, ...after]), usCpi: cpi(US) }, RATES, TODAY);
  return view.cards.find((c) => c.id === "inflation")!.plot as LinePlot;
};
const H = 140;
/** 선분이 상자를 지나는가 — 선분을 잘게 나눠 봄 */
const crosses = (p: LinePlot, width: number) =>
  p.lines.flatMap((label) => {
    if (!label.end) return [];
    const left = (label.end.x / 100) * width + 8;
    const top = (label.end.labelY / 100) * H - 6;
    return p.lines.flatMap((line) =>
      line.at.slice(1).flatMap((to, i) => {
        const from = line.at[i];
        if (!from || !to) return [];
        const hit = Array.from({ length: 201 }, (_, s) => s / 200).some((s) => {
          const x = ((from.x + (to.x - from.x) * s) / 100) * width;
          const y = ((from.y + (to.y - from.y) * s) / 100) * H;
          return x > left && x < left + 30 && y > top && y < top + 12;
        });
        return hit ? [`${label.country} 라벨 ${label.end!.text} ↔ ${line.country} 선 ${i}→${i + 1}`] : [];
      }),
    );
  });

describe.each([
  ["내려감(운영 모양)", [2.8, 2.7]],
  ["올라감", [3.0, 3.1]],
  ["평평함", [2.9, 2.9]],
  ["크게 내려감", [2.5, 2.1]],
  ["크게 올라감", [3.2, 3.4]],
])("끝 라벨 · 뒤 선이 %s", (_name, after) => {
  it.each([180, 420])("그래프 너비 %ipx — 라벨 글자를 지나는 선 없음 · 그래프 안 · 점 옆", (width) => {
    const p = plot(after);
    expect(p.lines.map((l) => l.end?.text)).toEqual(["2.9%", "3.7%"]);
    expect(crosses(p, width)).toEqual([]);
    for (const l of p.lines) {
      expect(l.end!.labelY, `${l.country} 그래프 안`).toBeGreaterThanOrEqual(0);
      expect(l.end!.labelY, `${l.country} 그래프 안`).toBeLessThanOrEqual(100);
      expect(Math.abs(l.end!.labelY - l.end!.y), `${l.country} 점에서 세로 거리`).toBeLessThanOrEqual(20);
    }
    const [a, b] = p.lines.map((l) => l.end!.labelY);
    expect(Math.abs(a! - b!) * (H / 100), "두 라벨 세로 거리(px)").toBeGreaterThanOrEqual(12);
  });
});

// 두 라벨이 그래프 맨 위 · 맨 아래에 몰릴 때 — 경계 안으로 옮긴 라벨이 다시 선에 걸리지 않음
const edge = (kr: number[], us: number[]) => fxDriversView({ ...INPUT, krCpi: cpi(kr), usCpi: cpi(us) }, RATES, TODAY).cards.find((c) => c.id === "inflation")!.plot as LinePlot;
const flat = (v: number) => Array.from({ length: 11 }, () => v);
describe.each([
  ["위 · 뒤 선 내려감", [...flat(2), 4.2, 4.1, 4.0], [...flat(2), 4.3]],
  ["위 · 뒤 선 평평", [...flat(2), 4.2, 4.2, 4.2], [...flat(2), 4.3]],
  ["위 · 두 값 같음 · 내려감", [...flat(2), 4.3, 4.1, 3.9], [...flat(2), 4.3]],
  ["아래 · 뒤 선 올라감", [...flat(4), 2.0, 2.1, 2.2], [...flat(4), 2.1]],
  ["아래 · 뒤 선 평평", [...flat(4), 2.0, 2.0, 2.0], [...flat(4), 2.1]],
  ["아래 · 두 값 같음 · 올라감", [...flat(4), 2.0, 2.2, 2.4], [...flat(4), 2.0]],
])("끝 라벨 · 경계 %s", (_name, kr, us) => {
  it.each([180, 420])("그래프 너비 %ipx — 선 겹침 없음 · 그래프 안 · 라벨끼리 12px", (width) => {
    const p = edge(kr, us);
    expect(crosses(p, width)).toEqual([]);
    const [a, b] = p.lines.map((l) => l.end!.labelY);
    for (const y of [a!, b!]) expect(y >= 0 && y <= 100, `labelY ${a} · ${b}`).toBe(true);
    expect(Math.abs(a! - b!) * (H / 100)).toBeGreaterThanOrEqual(12);
  });
});
