// 작업 0439 — 가장 싼 날 3일 · 범례 견본 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요청: "사용자 들은 싼곳부터 보고 싶어 할텐데 표시가 제대로 되어 있지 않아 구분하기 힘들다"
import { describe, expect, it } from "vitest";
import { legendSamples, topDays } from "./airfare-view";

const days = (list: [string, number][]) => list.map(([depart, price]) => ({ depart, return: depart, price }));
const D = days([["2026-12-02", 267600], ["2026-12-03", 326000], ["2026-12-06", 431000], ["2026-12-09", 276000], ["2026-12-29", 289000], ["2026-12-30", 326000]]);

describe("가장 싼 날 3일", () => {
  it("가격 낮은 순 3일 · 날짜 · 만 원 · 낭독 이름(보이는 글로 시작 · 작업 0471)", () => {
    expect(topDays(D)).toEqual([
      { index: 0, rank: 1, depart: "2026-12-02", date: "12/2(수)", price: "26.8만", name: "1 12/2(수) 26.8만 · 1위 12월 2일 출발 267,600원" },
      { index: 3, rank: 2, depart: "2026-12-09", date: "12/9(수)", price: "27.6만", name: "2 12/9(수) 27.6만 · 2위 12월 9일 출발 276,000원" },
      { index: 4, rank: 3, depart: "2026-12-29", date: "12/29(화)", price: "28.9만", name: "3 12/29(화) 28.9만 · 3위 12월 29일 출발 289,000원" },
    ]);
  });
  it("같은 가격이면 이른 날짜 먼저", () => {
    const same = days([["2026-12-05", 300000], ["2026-12-06", 200000], ["2026-12-07", 300000], ["2026-12-08", 200000]]);
    expect(topDays(same).map((t) => t.depart)).toEqual(["2026-12-06", "2026-12-08", "2026-12-05"]);
  });
  it("3일 미만이면 있는 만큼 · 없으면 빈 목록(지어내지 않음)", () => {
    expect(topDays(days([["2026-12-05", 300000]]))).toHaveLength(1);
    expect(topDays([])).toEqual([]);
  });
  it("받은 목록 순서를 바꾸지 않음", () => {
    const copy = D.map((d) => d.depart);
    topDays(D);
    expect(D.map((d) => d.depart)).toEqual(copy);
  });
});

describe("범례 견본 숫자 — 지금 띠의 실제 값만", () => {
  it("가장 싼 날 = 최저가 · 비싼 편 = 최고가 · 싼 편 = 싼 편 칸의 최저가 다음 값", () => {
    const eight = days([["2026-12-01", 100000], ["2026-12-02", 120000], ["2026-12-03", 130000], ["2026-12-04", 200000], ["2026-12-05", 210000], ["2026-12-06", 220000], ["2026-12-07", 400000], ["2026-12-08", 500000]]);
    expect(legendSamples(eight)).toEqual({ best: "10.0", low: "12.0", high: "50.0" });
  });
  it("그 단계 칸이 없으면 null (숫자 없는 견본)", () => {
    expect(legendSamples(days([["2026-12-01", 100000]])).low).toBeNull();
    expect(legendSamples([])).toEqual({ best: null, low: null, high: null });
  });
});
