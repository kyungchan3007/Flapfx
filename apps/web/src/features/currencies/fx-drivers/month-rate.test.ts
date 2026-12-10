// 작업 0536 — 말풍선의 원/달러 = 그달 마지막 고시일 값
import { describe, expect, it } from "vitest";
import { monthRates } from "./month-rate";

describe("monthRates", () => {
  it("달마다 마지막 고시일 값 · 입력 순서와 무관", () => {
    const rows = [
      { date: "2026-05-29", baseRate: 1490 },
      { date: "2026-05-02", baseRate: 1400 },
      { date: "2026-06-30", baseRate: 1527 },
      { date: "2026-06-01", baseRate: 1500 },
    ];
    expect([...monthRates(rows)].sort()).toEqual([["2026-05", 1490], ["2026-06", 1527]]);
  });
  it("기록이 없는 달은 값이 없음 (지어내지 않음)", () => {
    expect(monthRates([]).size).toBe(0);
    expect(monthRates([{ date: "2026-05-29", baseRate: 1490 }]).has("2026-04")).toBe(false);
  });
});
