// 작업 0493 — 홈 12달 막대: 값 글 · 이번 달 · 그래프 이름 · 가로 막대 폭 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — apps/web/src/features/home/timing/year-bars-view.ts
//   export type YearBar = { month; heightPct; tone; value: string | null; now: boolean; widthPct: number | null }
//     value = 지수 평균 소수 한 자리 글("122.4") · 값 없는 달 null
//     now = 그 달이 이번 달이고 값이 있음 (이번 달 값이 없으면 어느 달도 true 아님)
//     widthPct = 가로 막대 폭 % = 20 + (값 − 최저) / (최고 − 최저) × 80 · 값 없는 달 null
//   export function yearBars(t: TravelTiming, nowMonth?: number | null): YearBar[]     // nowMonth 를 안 주면 now 는 모두 false · 기존 heightPct · tone 은 그대로
//   export function yearAria(t: TravelTiming, nowMonth?: number | null): string        // 달마다 "N월 값" · 이번 달이 있으면 "이번 달" 포함 · 가장 높은 달 · 가장 낮은 달 유지 · ready 가 아니면 ""
//   export function koreaMonth(now: Date): number                                      // 한국 시간(UTC+9) 달 1~12
//   export function koreaToday(now: Date): string                                      // 한국 시간 날짜 "YYYY-MM-DD"
import { describe, expect, it } from "vitest";
import type { TravelTiming } from "./travel-timing";
import { koreaMonth, koreaToday, yearAria, yearBars } from "./year-bars-view";

const AVG = [127.34, 122.3, 121.9, 129.3, 138.7, 136.5, 136.7, 136.2, 133.8, 134.2, 119.8, 122.4];
const ready = (skip: number[] = []): TravelTiming => {
  const months = AVG.map((avg, i) => ({ month: i + 1, avg })).filter((m) => !skip.includes(m.month));
  const avgs = months.map((m) => m.avg);
  return { kind: "ready", months, cheapest: months.find((m) => m.avg === Math.min(...avgs))!.month, priciest: months.find((m) => m.avg === Math.max(...avgs))!.month, years: 3, complete: skip.length === 0 };
};

describe("값 글 — 막대마다 소수 한 자리", () => {
  it("12개 모두 값 글", () => {
    const bars = yearBars(ready(), 12);
    expect(bars.map((b) => b.value)).toEqual(["127.3", "122.3", "121.9", "129.3", "138.7", "136.5", "136.7", "136.2", "133.8", "134.2", "119.8", "122.4"]);
  });
  it("값 없는 달은 null · 막대 없음 (지어내지 않음)", () => {
    const bars = yearBars(ready([3, 7]), 12);
    expect(bars[2]).toMatchObject({ month: 3, value: null, heightPct: null, widthPct: null, now: false });
    expect(bars).toHaveLength(12);
  });
  it("정수 값도 소수 한 자리 글", () => {
    const t: TravelTiming = { kind: "ready", months: [{ month: 1, avg: 120 }, { month: 2, avg: 130.04 }], cheapest: 1, priciest: 2, years: 1, complete: false };
    expect(yearBars(t, null)[0].value).toBe("120.0");
    expect(yearBars(t, null)[1].value).toBe("130.0");
  });
  it("ready 가 아니면 빈 목록", () => {
    expect(yearBars({ kind: "preparing" }, 12)).toEqual([]);
  });
});

describe("이번 달", () => {
  it("그 달 막대만 now · 기존 톤 · 높이는 그대로", () => {
    const withNow = yearBars(ready(), 12);
    const without = yearBars(ready());
    expect(withNow.filter((b) => b.now).map((b) => b.month)).toEqual([12]);
    expect(without.some((b) => b.now)).toBe(false);
    expect(withNow.map((b) => [b.heightPct, b.tone])).toEqual(without.map((b) => [b.heightPct, b.tone]));
  });
  it("이번 달 지수가 아직 없으면(월 초) 어느 달도 now 아님", () => {
    expect(yearBars(ready([12]), 12).some((b) => b.now)).toBe(false);
  });
  it("이번 달이 가장 싼 달이어도 톤은 low 그대로 · now 도 true", () => {
    const b = yearBars(ready(), 11)[10];
    expect(b).toMatchObject({ month: 11, tone: "low", now: true });
  });
  it("nowMonth 가 null · 범위 밖이면 now 없음", () => {
    expect(yearBars(ready(), null).some((b) => b.now)).toBe(false);
    expect(yearBars(ready(), 13).some((b) => b.now)).toBe(false);
  });
});

describe("가로 막대 폭 = 20 + (값 − 최저) / (최고 − 최저) × 80 %", () => {
  it("가장 싼 달 20 · 가장 비싼 달 100 · 가운데는 선형", () => {
    const bars = yearBars(ready(), 12);
    expect(bars[10].widthPct).toBeCloseTo(20, 6); // 11월 119.8
    expect(bars[4].widthPct).toBeCloseTo(100, 6); // 5월 138.7
    expect(bars[11].widthPct).toBeCloseTo(20 + ((122.4 - 119.8) / (138.7 - 119.8)) * 80, 4);
    for (const b of bars) {
      expect(b.widthPct).toBeGreaterThanOrEqual(20);
      expect(b.widthPct).toBeLessThanOrEqual(100);
    }
  });
  it("값 순서와 폭 순서가 같음", () => {
    const bars = yearBars(ready(), 12);
    const byValue = [...bars].sort((a, b) => Number(a.value) - Number(b.value)).map((b) => b.widthPct);
    expect(byValue).toEqual([...byValue].sort((a, b) => (a ?? 0) - (b ?? 0)));
  });
});

describe("그래프 이름 — 달마다 값 · 이번 달", () => {
  it("12달 값이 모두 이름에 들어 있음", () => {
    const aria = yearAria(ready(), 12);
    AVG.forEach((v, i) => expect(aria, `${i + 1}월`).toContain(`${i + 1}월 ${v.toFixed(1)}`));
  });
  it("이번 달이 이름에 들어 있음", () => {
    expect(yearAria(ready(), 12)).toMatch(/이번 달[^.]*12월|12월[^.]*이번 달/);
  });
  it("가장 높은 달 · 가장 낮은 달 문장 유지", () => {
    const aria = yearAria(ready(), 12);
    expect(aria).toContain("5월이 가장 높고");
    expect(aria).toContain("11월이 가장 낮습니다");
  });
  it("이번 달 지수가 없으면 이번 달을 말하지 않음 · 값 없는 달은 적지 않음", () => {
    const aria = yearAria(ready([12, 3]), 12);
    expect(aria).not.toContain("이번 달");
    expect(aria).not.toContain("3월 ");
  });
  it("ready 가 아니면 빈 글", () => {
    expect(yearAria({ kind: "preparing" }, 12)).toBe("");
  });
});

describe("한국 시간 달 · 날짜", () => {
  it("UTC 로 11월 말 16시(한국 12월 1일 01시)는 12월", () => {
    expect(koreaMonth(new Date("2026-11-30T16:00:00Z"))).toBe(12);
    expect(koreaToday(new Date("2026-11-30T16:00:00Z"))).toBe("2026-12-01");
  });
  it("UTC 로 12월 1일 14시(한국 23시)는 아직 12월 1일", () => {
    expect(koreaMonth(new Date("2026-12-01T14:59:00Z"))).toBe(12);
    expect(koreaToday(new Date("2026-12-01T14:59:00Z"))).toBe("2026-12-01");
  });
  it("해가 바뀜 — UTC 12월 31일 15시는 한국 1월 1일", () => {
    expect(koreaMonth(new Date("2026-12-31T15:00:00Z"))).toBe(1);
    expect(koreaToday(new Date("2026-12-31T15:00:00Z"))).toBe("2027-01-01");
  });
});
