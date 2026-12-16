// 작업 0595 — 선 카드 끝 라벨은 그래프 오른쪽 바깥 여백에 점 높이로 (선과 겹칠 일 없음) · 두 라벨이 가까우면 세로로 벌림 · 0~100 안
//   좌표는 0~100(%) · 그래프 높이 140px · 가로 바깥 자리 · 겹침은 스토리가 실제 화면으로 확인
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
const flat = (v: number, n: number) => Array.from({ length: n }, () => v);
const labels = (kr: number[], us: number[]) =>
  (fxDriversView({ ...INPUT, krCpi: cpi(kr), usCpi: cpi(us) }, RATES, TODAY).cards.find((c) => c.id === "inflation")!.plot as LinePlot).lines.map((l) => l.end!);

describe.each([
  ["떨어져 있음 · 뒤 선 내려감", [...KR, 2.8, 2.7], US],
  ["떨어져 있음 · 뒤 선 올라감", [...KR, 3.0, 3.1], US],
  ["위 끝에서 가까움", [...flat(2, 11), 4.2, 4.1, 4.0], [...flat(2, 11), 4.3]],
  ["위 끝에서 같음", [...flat(2, 11), 4.3, 4.1, 3.9], [...flat(2, 11), 4.3]],
  ["아래 끝에서 가까움", [...flat(4, 11), 2.0, 2.1, 2.2], [...flat(4, 11), 2.1]],
  ["아래 끝에서 같음", [...flat(4, 11), 2.0, 2.2, 2.4], [...flat(4, 11), 2.0]],
])("끝 라벨 · %s", (_name, kr, us) => {
  it("그래프 안 · 가깝지 않으면 점 높이 그대로 · 가까우면 12px 이상 벌리고 위아래 순서 유지", () => {
    const [a, b] = labels(kr, us);
    const near = Math.abs(a!.y - b!.y) * (H / 100) < 16;
    for (const e of [a!, b!]) {
      expect(e.labelY, "그래프 안").toBeGreaterThanOrEqual(0);
      expect(e.labelY, "그래프 안").toBeLessThanOrEqual(100);
      if (!near) expect(e.labelY).toBe(e.y);
      else expect(Math.abs(e.labelY - e.y), "점에서 세로 거리").toBeLessThanOrEqual(20);
    }
    expect(Math.abs(a!.labelY - b!.labelY) * (H / 100), "두 라벨 세로 거리(px)").toBeGreaterThanOrEqual(12);
    if (a!.y !== b!.y) expect(a!.labelY < b!.labelY).toBe(a!.y < b!.y);
  });
});
