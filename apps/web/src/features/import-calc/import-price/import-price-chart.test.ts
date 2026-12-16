// 작업 0597 — 휴대폰 값 목록: 끝 말풍선과 같은 값 · 달 · 못 받은 값은 빈 표시
import { describe, expect, it } from "vitest";
import { importPriceChart } from "./import-price-chart";

const rows = [
  { period: "2025-10", fx: 1400, price: 140 },
  { period: "2025-11", fx: 1410.4, price: 156.859 },
  { period: "2025-12", fx: 1323.6, price: null },
];

describe("importPriceChart — 값 목록", () => {
  it("수입물가 · 원/달러 · 기준 차례 · 값과 달은 각 선의 마지막 값(말풍선과 같음)", () => {
    expect(importPriceChart(rows)!.list.map(({ key, label, month, value }) => ({ key, label, month, value }))).toEqual([
      { key: "price", label: "수입물가", month: "25.11", value: "156.86" },
      { key: "fx", label: "원/달러", month: "25.12", value: "1,324원" },
      { key: "base", label: "기준", month: "25.10", value: "100" },
    ]);
  });

  it("수입물가를 못 받으면 선이 없으므로 두 줄이 – · 기준 줄 없음 (지어내지 않음)", () => {
    const list = importPriceChart(rows.map((r) => ({ ...r, price: null })))!.list;
    expect(list.map((r) => [r.key, r.value])).toEqual([["price", "–"], ["fx", "–"]]);
  });
});

describe("importPriceChart — 값 목록의 진행 중 (작업 0594 와 같은 판정)", () => {
  const ongoing = (today: string) => importPriceChart(rows, today)!.list.map((r) => [r.key, r.ongoing]);

  it("원/달러 마지막 달이 이번 달이면 그 줄만 진행 중", () => {
    expect(ongoing("2025-12-10")).toEqual([["price", ""], ["fx", " · 진행 중"], ["base", ""]]);
  });
  it("지난 달 값이면 표시 없음", () => {
    expect(ongoing("2026-01-05").map(([, mark]) => mark)).toEqual(["", "", ""]);
  });
});

