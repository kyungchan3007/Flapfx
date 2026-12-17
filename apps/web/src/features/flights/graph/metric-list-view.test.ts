// 작업 0516 (#698) — 360 미만 지표 목록 순수 계산: 값 · 작년 대비 글 · 없는 지표 줄 없음 · 작은 선 (받은 값만)
import { describe, expect, it } from "vitest";
import { SPARK_BOX, metricCheap, metricRows, sparkPath } from "./metric-list-view";

const at = (period: string, value: number) => ({ period, value });
const yoy = (before: number, now: number) => [at("2025-11", before), at("2026-11", now)];
const fx = [at("2026-10", 1400), at("2026-11", 1322.6)];
/** i 번째 달 (2024-01 부터) */
const month = (i: number, value: number) => at(`${2024 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`, value);
const points = (path: string) => [...path.matchAll(/([ML])(-?[\d.]+),(-?[\d.]+)/g)].map((m) => ({ cmd: m[1], x: Number(m[2]), y: Number(m[3]) }));

describe("metricRows — 지표마다 한 줄", () => {
  it("세 줄 · 이름에 달 · 값은 받은 그대로 · 오름 ▲ · 내림 ▼", () => {
    const [air, tour, won] = metricRows(yoy(100, 125.2), yoy(100, 80), fx);
    expect(air).toMatchObject({ id: "air", name: "국제항공료 · 11월", value: "125.2", change: { kind: "up", text: "▲ 작년보다 +25.2%" }, note: null });
    expect(tour).toMatchObject({ id: "tour", name: "해외단체여행비 · 11월", value: "80.0", change: { kind: "down", text: "▼ 작년보다 -20.0%" }, note: null });
    expect(won).toMatchObject({ id: "fx", name: "원/달러 · 11월 평균", value: "1,323원", change: null, note: "최근 2년 흐름" });
  });

  it("들어온 순서가 섞여도 가장 최근 달을 씀", () => {
    const shuffled = [...yoy(100, 125.2)].reverse();
    expect(metricRows(shuffled, null, [...fx].reverse())).toEqual(metricRows(yoy(100, 125.2), null, fx));
  });

  it("기준 안의 변화는 기호 없이 · 작년 값이 없으면 '작년 자료 미제공'", () => {
    expect(metricRows(yoy(100, 100.1), null, [])[0]!.change).toEqual({ kind: "flat", text: "작년보다 +0.1%" });
    expect(metricRows([at("2026-11", 100)], null, [])[0]!.change).toEqual({ kind: "none", text: "작년 자료 미제공" });
  });

  it("자료가 없는 지표는 줄이 없음", () => {
    expect(metricRows(yoy(100, 110), null, []).map((r) => r.id)).toEqual(["air"]);
    expect(metricRows(null, [], fx).map((r) => r.id)).toEqual(["fx"]);
    expect(metricRows(null, null, [])).toEqual([]);
  });
});

describe("sparkPath — 작은 선", () => {
  it("값이 하나 이하면 선 없음", () => {
    expect(sparkPath([])).toBe("");
    expect(sparkPath([at("2026-11", 1)])).toBe("");
  });

  it("상자 안에 맞춤 — 첫 달 왼쪽 끝 · 마지막 달 오른쪽 끝 · 큰 값이 위", () => {
    expect(points(sparkPath([at("2026-09", 10), at("2026-10", 30), at("2026-11", 20)]))).toEqual([
      { cmd: "M", x: 0, y: SPARK_BOX.height },
      { cmd: "L", x: SPARK_BOX.width / 2, y: 0 },
      { cmd: "L", x: SPARK_BOX.width, y: SPARK_BOX.height / 2 },
    ]);
  });

  it("최근 24개월만 — 그보다 앞의 값은 모양에 영향 없음", () => {
    const recent = Array.from({ length: 24 }, (_, i) => month(i + 6, 100 + i));
    const older = Array.from({ length: 6 }, (_, i) => month(i, 9999));
    expect(points(sparkPath([...older, ...recent]))).toHaveLength(24);
    expect(sparkPath([...older, ...recent])).toBe(sparkPath(recent));
  });

  it("빠진 달은 잇지 않고 끊음 · 값이 모두 같으면 가운데 줄", () => {
    expect(points(sparkPath([at("2026-07", 1), at("2026-08", 2), at("2026-10", 3), at("2026-11", 4)])).map((p) => p.cmd)).toEqual(["M", "L", "M", "L"]);
    expect(points(sparkPath([at("2026-10", 5), at("2026-11", 5)])).map((p) => p.y)).toEqual([SPARK_BOX.height / 2, SPARK_BOX.height / 2]);
  });
});

describe("metricCheap — 좁은 화면 숫자판", () => {
  const card = { label: "가장 저렴한 달 (최근 5년 평균)", note: "같은 달 평균 기준" };
  it("달이 둘이면 첫 달만 · 라벨과 안내 글은 그대로", () => {
    expect(metricCheap({ ...card, value: "3월 · 11월" })).toEqual({ ...card, value: "3월" });
    expect(metricCheap({ ...card, value: "3월" })).toEqual({ ...card, value: "3월" });
    expect(metricCheap(null)).toBeNull();
  });
});
