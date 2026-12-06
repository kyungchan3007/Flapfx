// 작업 0290 — 요일별 평균 막대 길이 = 그 요일 평균 ÷ 가장 비싼 요일 평균 (사용자 결정: 시안 57번 전부 수정)
//   값이 없는 요일은 0 · 한 요일만 있거나 모두 같으면 60 (지금 동작 그대로) · 길이는 100 을 넘지 않음 · 받지 못한 값은 만들지 않음
import type { AirfareCity } from "@hav/shared/airfare";
import { describe, expect, it } from "vitest";
import { cityView, monthMark } from "./airfare-view";

const city = (days: { depart: string; price: number }[]): AirfareCity => ({ id: "t", city: "도쿄", airport: "NRT", fetchedOn: "2026-11-19", days: days.map((d) => ({ ...d, return: d.depart })) }) as unknown as AirfareCity;
// 2026-11-16 은 월요일 → 일주일(월~일)
const WEEK = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22"];

describe("cityView.weekBars — 막대 길이 (작업 0290)", () => {
  it("길이 = 평균 ÷ 가장 비싼 요일 평균 × 100 · 가장 비싼 요일은 100 · 가장 싼 요일도 0 에서 시작(25 로 올리지 않음)", () => {
    const prices = [300000, 400000, 250000, 350000, 450000, 500000, 600000];
    const v = cityView(city(WEEK.map((d, i) => ({ depart: d, price: prices[i] }))));
    const bars = v?.weekBars ?? [];
    expect(bars.map((b) => b.label)).toEqual(["월", "화", "수", "목", "금", "토", "일"]);
    bars.forEach((b, i) => expect(b.percent).toBeCloseTo((100 * prices[i]) / 600000, 2)); // 작업 0433: 길이는 소수 둘째 자리로 맞춤(±0.005)
    expect(Math.max(...bars.map((b) => b.percent))).toBe(100);
    expect(bars[2].percent, "가장 싼 요일(수) = 250000 ÷ 600000").toBeCloseTo(41.667, 2);
    expect(bars.filter((b) => b.min).map((b) => b.label), "가장 싼 요일 진한 색 강조는 그대로").toEqual(["수"]);
  });
  it("같은 요일이 여럿이면 그 요일의 평균으로", () => {
    const v = cityView(city([...WEEK, "2026-11-23"].map((d, i) => ({ depart: d, price: i === 7 ? 500000 : 300000 })))); // 월요일이 두 번: 평균 40만
    const bars = v?.weekBars ?? [];
    expect(bars[0].average).toBe(400000);
    expect(bars[0].percent).toBe(100);
    expect(bars[1].percent).toBeCloseTo(75, 6);
  });
  it("값이 없는 요일은 길이 0 · 평균 null(지어내지 않음)", () => {
    const v = cityView(city([{ depart: WEEK[0], price: 300000 }, { depart: WEEK[1], price: 600000 }]));
    const bars = v?.weekBars ?? [];
    expect(bars[0].percent).toBeCloseTo(50, 6);
    expect(bars[1].percent).toBe(100);
    for (const b of bars.slice(2)) { expect(b.average).toBeNull(); expect(b.percent).toBe(0); }
  });
  it("한 요일만 있거나 모두 같으면 60(지금 동작 그대로)", () => {
    expect(cityView(city([{ depart: WEEK[0], price: 300000 }]))?.weekBars[0].percent).toBe(60);
    const same = cityView(city(WEEK.map((d) => ({ depart: d, price: 400000 }))));
    for (const b of same?.weekBars ?? []) expect(b.percent).toBe(60);
  });
});

// 작업 0433 — 같은 요일 평균이 나누어떨어지지 않으면 (100 * v) / hi 가 100 에서 미세하게 벗어남 (99.99999999999999 → translateX(-1.4e-14%) · 달력 막대 e2e 가 NaN 으로 읽음)
//   실제로 벗어나는 값: 월요일 6일 합 4341454 → 평균 723575.666… 일 때 99.99999999999999 · 월요일 3일 합 1230092 → 100.00000000000001
describe("cityView.weekBars — 가장 긴 막대는 정확히 100 (작업 0433)", () => {
  const MONDAYS = ["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"];
  const view = (mondayPrices: number[]) => cityView(city([...mondayPrices.map((price, i) => ({ depart: MONDAYS[i], price })), { depart: "2026-11-17", price: 300000 }]));
  const style = (percent: number) => `translateX(${percent - 100}%)`; // airfare-calendar.tsx 가 막대에 쓰는 글

  it("평균이 나누어떨어지지 않아도 가장 긴 막대 = 정확히 100 (99.99999999999999 아님)", () => {
    const bars = view([723575, 723575, 723575, 723575, 723575, 723579])?.weekBars ?? []; // 합 4341454 · 평균 723575.666…
    expect(bars[0].percent).toBe(100);
    expect(style(bars[0].percent)).toBe("translateX(0%)");
  });
  it("100 을 넘지 않음 (100.00000000000001 아님)", () => {
    const bars = view([410030, 410031, 410031])?.weekBars ?? []; // 합 1230092 · 평균 410030.666…
    expect(bars[0].percent).toBe(100);
    expect(Math.max(...bars.map((b) => b.percent))).toBe(100);
  });
  it("모든 막대 길이는 소수 둘째 자리까지 · 막대 style 글에 지수 표기(e)가 없음", () => {
    const bars = view([723575, 723575, 723575, 723575, 723575, 723579])?.weekBars ?? [];
    for (const b of bars) {
      expect(Number(b.percent.toFixed(2)), `${b.label} ${b.percent}`).toBe(b.percent);
      expect(style(b.percent), b.label).not.toMatch(/\d[eE][+-]?\d/);
    }
    expect(bars[1].percent, "화요일 300000 ÷ 723575.67 = 41.46%").toBeCloseTo(41.46, 2);
  });
  it("여러 값으로 훑어도(합 · 개수 조합) 가장 긴 막대는 100 · 모두 소수 둘째 자리 이내", () => {
    for (let n = 2; n <= 6; n++) {
      for (let extra = 0; extra < n; extra++) {
        const prices = Array.from({ length: n }, (_, k) => 700000 + (k === 0 ? extra * 3 + 1 : 0) + k * 2);
        const bars = view(prices)?.weekBars ?? [];
        expect(bars[0].percent, `n=${n} extra=${extra}`).toBe(100);
        for (const b of bars) expect(Number(b.percent.toFixed(2))).toBe(b.percent);
      }
    }
  });
});

describe("날짜 칸 접근 이름 (작업 0471)", () => {
  const view = cityView({ airport: "NRT", city: "도쿄", fetchedOn: "2026-12-04", days: [{ depart: "2026-12-04", return: "2026-12-11", price: 411759 }, { depart: "2026-12-05", return: "2026-12-12", price: 300000 }] } as never)!;
  it("보이는 글(요일 · 날짜 · 만 원)로 시작하고 자세한 뜻이 뒤에", () => {
    expect(view.cells[0].label).toBe("오늘 4 41.2 · 12월 4일(금) 출발 411,759원");
  });
  it("가장 싼 날은 끝에 '가장 저렴한 날'", () => {
    expect(view.cells[1].label).toBe("토 5 30.0 · 12월 5일(토) 출발 300,000원 · 가장 저렴한 날");
  });
});

describe("monthMark · 새 달이 시작되는 칸만 월 표시 (작업 0496 추가 3)", () => {
  it("1일이면 월 글, 그 밖의 날은 null", () => {
    expect(monthMark("2027-01-01")).toBe("1월");
    expect(monthMark("2026-12-01")).toBe("12월");
    expect(monthMark("2026-12-31")).toBeNull();
    expect(monthMark("2027-01-02")).toBeNull();
    expect(monthMark("2026-12-10")).toBeNull();
  });

  it("12월 28일 ~ 1월 3일 주에서는 1월 1일 칸만 월을 가짐", () => {
    const days = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"].map((depart, i) => ({ depart, return: depart, price: 300000 + i * 1000 }));
    const view = cityView({ id: "NRT", airport: "NRT", city: "도쿄", fetchedOn: "2026-12-20", days });
    expect(view!.cells.map((c) => c.month)).toEqual([null, null, null, null, "1월", null, null]);
    expect(view!.cells[4].label, "접근 이름은 전체 날짜").toContain("1월 1일");
  });
});
