// 작업 0617 — 요약 숫자 · 최고 · 최저 표시는 점이 아무리 많아도 원본 날짜 목록 기준 (그래프 그리기에서만 점을 줄임)
import { describe, expect, it } from "vitest";
import { cardRateText } from "../detail/detail-view";
import { periodChartView } from "./period-chart-view";

const days = Array.from({ length: 3000 }, (_, i) => ({ date: new Date(Date.UTC(2018, 0, 1 + i)).toISOString().slice(0, 10), baseRate: i === 1234 ? 1800 : i === 2001 ? 900 : 1300 + ((i * 37) % 113) / 3 }));

describe("periodChartView — 점이 많은 자료", () => {
  const v = periodChartView(days, "1년", 1)!;
  const t = (n: number) => cardRateText(n, { baseRate: days.at(-1)!.baseRate, unit: 1 });
  const avg = days.reduce((sum, d) => sum + d.baseRate, 0) / days.length;
  it("화면 읽기 글 · 평균선은 원본 전체의 계산", () => {
    expect(v.aria).toBe(`1년 흐름 — 최저 ${t(900)} · 최고 ${t(1800)} · 평균 ${t(avg)} · 마지막 ${days.at(-1)!.date} ${t(days.at(-1)!.baseRate)}`);
    expect(v.refs[0]!.v).toBeCloseTo(avg, 9);
  });
  it("점은 모두 넘기고 최고 · 최저 표시는 그 점을 가리킴", () => {
    expect(v.points).toHaveLength(3000);
    expect(v.marks.map((m) => [m.kind, v.points[m.index]!.v])).toEqual([["max", 1800], ["min", 900]]);
  });
});
