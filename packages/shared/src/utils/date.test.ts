// 작업 0594 (A5) — 진행 중인 달 판정 (오늘은 한국 날짜)
import { describe, expect, it } from "vitest";
import { isOngoingMonth } from "./date";

describe("isOngoingMonth", () => {
  it("오늘이 속한 달만 진행 중 — 말일도 아직 진행 중", () => {
    expect(isOngoingMonth("2026-12", "2026-12-01")).toBe(true);
    expect(isOngoingMonth("2026-12", "2026-12-31")).toBe(true);
  });
  it("지난 달 · 해가 다른 같은 달은 아님", () => {
    expect(isOngoingMonth("2026-11", "2026-12-16")).toBe(false);
    expect(isOngoingMonth("2025-12", "2026-12-16")).toBe(false);
    expect(isOngoingMonth("2026-12", "2027-01-01")).toBe(false);
  });
});
