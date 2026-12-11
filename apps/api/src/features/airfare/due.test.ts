// 작업 0234 R9 — 이 회차에서 받을 도시 판단 (순수 함수 · 테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — apps/api/src/features/airfare/due.ts   ※ 이름 · 모양은 이 테스트의 가정
//   export function isAirfareDay(today: string /* 한국 날짜 YYYY-MM-DD */): boolean       월 · 수 · 금이면 true
//   export function airfareDue(today: string, fetchedToday: string[] /* 오늘 이미 받은 공항 코드 */): string[]
//     월 · 수 · 금이 아니면 [] · 맞으면 그 요일 등급의 공항 중 이미 받은 것을 뺀 나머지(순서 유지 · 작업 0533) — 재시도 회차는 받지 못한 공항만 다시 부름(작업 0467)
import { describe, expect, it } from "vitest";
import { airfareDue, isAirfareDay } from "./due";

// 작업 0533 · 0547 — 등급: 월 · 수 · 금 14곳 · 월 · 금 2곳(DPS · CNX) · 월 2곳(HKT · LHR) · 파리 · 쿠알라룸푸르는 수집 멈춤
const MONDAY = ["NRT", "KIX", "FUK", "HKG", "BKK", "TPE", "PVG", "DAD", "SIN", "CXR", "HAN", "SGN", "JFK", "CEB", "DPS", "CNX", "HKT", "LHR"];
const WEDNESDAY = ["NRT", "KIX", "FUK", "HKG", "BKK", "TPE", "PVG", "DAD", "SIN", "CXR", "HAN", "SGN", "JFK", "CEB"];
const FRIDAY = ["NRT", "KIX", "FUK", "HKG", "BKK", "TPE", "PVG", "DAD", "SIN", "CXR", "HAN", "SGN", "JFK", "CEB", "DPS", "CNX"];

describe("월 · 수 · 금만 (R9)", () => {
  it("2026-11-16(월) ~ 11-22(일) 주: 월 수 금만 true", () => {
    const week = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22"];
    expect(week.map(isAirfareDay)).toEqual([true, false, true, false, true, false, false]);
  });
  it("달 · 해가 넘어가도 같은 규칙 (2026-12-30 수 · 2027-01-01 금 · 2027-01-02 토)", () => {
    expect([isAirfareDay("2026-12-30"), isAirfareDay("2027-01-01"), isAirfareDay("2027-01-02")]).toEqual([true, true, false]);
  });
});

describe("airfareDue — 요일 등급별 받을 공항 (작업 0533)", () => {
  it("월요일 18곳 · 수요일 14곳 · 금요일 16곳 · 순서 유지", () => {
    expect(airfareDue("2026-12-14", [])).toEqual(MONDAY);
    expect(airfareDue("2026-12-16", [])).toEqual(WEDNESDAY);
    expect(airfareDue("2026-12-18", [])).toEqual(FRIDAY);
  });
  it("화 · 목 · 토 · 일은 빈 목록", () => {
    for (const d of ["2026-12-15", "2026-12-17", "2026-12-19", "2026-12-20"]) expect(airfareDue(d, []), d).toEqual([]);
  });
  it("재시도 회차: 그날 받을 도시 중 못 받은 것만", () => {
    expect(airfareDue("2026-12-14", ["NRT", "KIX", "BKK"])).toEqual(MONDAY.filter((a) => !["NRT", "KIX", "BKK"].includes(a)));
    expect(airfareDue("2026-12-16", WEDNESDAY.filter((a) => a !== "SGN"))).toEqual(["SGN"]);
    expect(airfareDue("2026-12-16", WEDNESDAY)).toEqual([]);
    expect(airfareDue("2026-12-18", FRIDAY)).toEqual([]);
  });
  it("모르는 공항 코드가 와도 무시 (던지지 않음)", () => {
    expect(airfareDue("2026-12-16", ["XXX"])).toEqual(WEDNESDAY);
  });
});

describe("무료 한도 — 재시도를 뺀 한 달 첫 회차 호출 (작업 0533)", () => {
  it("2026-12 ~ 2028-12 모든 달이 250회 이하 · 가장 많은 달 224회", () => {
    const calls = new Map<string, number>();
    for (let t = Date.UTC(2026, 11, 1); t <= Date.UTC(2028, 11, 31); t += 86_400_000) {
      const day = new Date(t).toISOString().slice(0, 10);
      calls.set(day.slice(0, 7), (calls.get(day.slice(0, 7)) ?? 0) + airfareDue(day, []).length);
    }
    expect(calls.size).toBe(25);
    for (const [month, n] of calls) expect(n, month).toBeLessThanOrEqual(250);
    expect(Math.max(...calls.values())).toBe(224);
  });
});
