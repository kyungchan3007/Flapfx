// 작업 0493 — 요금 판 "N월 출발 실제 항공료": 이번 달 출발 · 오늘 이후 · 도시마다 최저가 · 싼 순서 6곳 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — apps/web/src/features/home/timing/fare-rank-view.ts
//   export type FareRow = { rank: number; city: string; price: number; priceText: string; barPct: number; lowest: boolean }
//     rank 1~6 · city = 달력 도시 이름 그대로 · priceText "26.8만 원"(만 단위 소수 한 자리 + " 원" · 공백 하나) · barPct = 가격 / (뽑힌 줄 중 최고가) × 100 · lowest = 1위만 true
//   export type FareRank = { month: number; rows: FareRow[]; cityCount: number; baseDate: string | null }
//     month = today 의 달 · cityCount = 이번 달 출발(오늘 이후) 자료가 있는 도시 수(6곳으로 자르기 전) · baseDate = 달력 fetchedOn 의 "MM.DD" · 없으면 null
//   export function fareRank(calendar: AirfareCalendar | null, today: string): FareRank | null
//     today = "YYYY-MM-DD"(한국 시간) · 자료가 없거나 이번 달 오늘 이후 출발이 하나도 없으면 null
//     도시마다 (이번 달 · 오늘 포함 이후 출발) 중 최저가 · 싼 순 · 같은 값이면 도시 이름 순 · 최대 6곳
//     같은 도시의 같은 가격이 여러 날이어도 한 줄
import type { AirfareCalendar } from "@hav/shared/airfare";
import { describe, expect, it } from "vitest";
import { fareRank } from "./fare-rank-view";

const city = (name: string, days: [string, number][], id = name): AirfareCalendar["cities"][number] => ({ id, city: name, airport: id.toUpperCase().slice(0, 3), fetchedOn: "2026-12-04", days: days.map(([depart, price]) => ({ depart, return: depart, price })) });
const cal = (cities: AirfareCalendar["cities"], fetchedOn: string | null = "2026-12-04"): AirfareCalendar => ({ fetchedOn, cities });
const TODAY = "2026-12-06";

const ELEVEN = cal([
  city("방콕", [["2026-12-10", 434000], ["2026-12-20", 520000]]),
  city("오사카", [["2026-12-08", 268000], ["2026-12-30", 300000]]),
  city("도쿄", [["2026-12-12", 282000]]),
  city("다낭", [["2026-12-15", 329000]]),
  city("나트랑", [["2026-12-09", 417000]]),
  city("싱가포르", [["2026-12-11", 433000]]),
  city("세부", [["2026-12-13", 500000]]),
  city("발리", [["2026-12-14", 610000]]),
  city("하노이", [["2026-12-16", 380000]]),
  city("푸껫", [["2026-12-17", 450000]]),
  city("마닐라", [["2026-12-18", 470000]]),
]);

describe("싼 순서 6곳", () => {
  const r = fareRank(ELEVEN, TODAY)!;
  it("오름차순 6줄 · 순위 1~6", () => {
    expect(r.rows).toHaveLength(6);
    expect(r.rows.map((x) => x.rank)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(r.rows.map((x) => x.price)).toEqual([268000, 282000, 329000, 380000, 417000, 433000]);
    expect(r.rows.map((x) => x.city)).toEqual(["오사카", "도쿄", "다낭", "하노이", "나트랑", "싱가포르"]);
  });
  it("가격은 그 도시 이번 달 출발의 최저가 (더 비싼 날 아님)", () => {
    expect(r.rows[0].price).toBe(268000);
    expect(r.rows.find((x) => x.city === "방콕")).toBeUndefined(); // 434000 은 7위
  });
  it("도시 수는 6곳으로 자르기 전 전체", () => {
    expect(r.cityCount).toBe(11);
  });
  it("1위만 lowest", () => {
    expect(r.rows.map((x) => x.lowest)).toEqual([true, false, false, false, false, false]);
  });
  it("달은 today 의 달", () => {
    expect(r.month).toBe(12);
  });
});

describe("글 · 막대", () => {
  const r = fareRank(ELEVEN, TODAY)!;
  it('가격 글 "26.8만 원" 꼴 — 만 단위 소수 한 자리', () => {
    expect(r.rows[0].priceText).toBe("26.8만 원");
    expect(r.rows[1].priceText).toBe("28.2만 원");
    expect(r.rows[5].priceText).toBe("43.3만 원");
  });
  it("가격이 만 단위로 떨어지지 않아도 반올림 한 자리", () => {
    const x = fareRank(cal([city("방콕", [["2026-12-10", 446327]])]), TODAY)!;
    expect(x.rows[0].priceText).toBe("44.6만 원");
  });
  it("막대 폭 = 가격 / 6곳 중 최고가 · 최고가 100", () => {
    expect(r.rows[5].barPct).toBeCloseTo(100, 6);
    expect(r.rows[0].barPct).toBeCloseTo((268000 / 433000) * 100, 6);
    expect(r.rows[1].barPct).toBeCloseTo((282000 / 433000) * 100, 6);
  });
  it("기준 날짜 글 MM.DD", () => {
    expect(r.baseDate).toBe("12.04");
    expect(fareRank(cal(ELEVEN.cities, "2027-01-09"), TODAY)!.baseDate).toBe("01.09");
  });
  it("달력에 받은 날이 없으면 baseDate null (칩을 그리지 않음)", () => {
    expect(fareRank(cal(ELEVEN.cities, null), TODAY)!.baseDate).toBeNull();
  });
});

describe("오늘 이후 · 이번 달만", () => {
  it("오늘 이전 출발은 제외 — 더 싸도 뺌", () => {
    const x = fareRank(cal([city("방콕", [["2026-12-01", 100000], ["2026-12-05", 150000], ["2026-12-20", 400000]])]), TODAY)!;
    expect(x.rows[0].price).toBe(400000);
  });
  it("오늘 출발은 포함", () => {
    const x = fareRank(cal([city("방콕", [["2026-12-06", 250000], ["2026-12-20", 400000]])]), TODAY)!;
    expect(x.rows[0].price).toBe(250000);
  });
  it("다른 달 출발은 제외 — 1월 · 11월", () => {
    const x = fareRank(cal([city("방콕", [["2026-11-30", 90000], ["2027-01-02", 95000], ["2026-12-31", 500000]])]), TODAY)!;
    expect(x.rows[0].price).toBe(500000);
  });
  it("작년 같은 달(다른 해) 출발은 제외", () => {
    const x = fareRank(cal([city("방콕", [["2025-12-20", 90000], ["2026-12-20", 500000]])]), TODAY)!;
    expect(x.rows[0].price).toBe(500000);
  });
  it("이번 달 자료가 없는 도시는 줄도 도시 수도 아님", () => {
    const x = fareRank(cal([city("방콕", [["2026-12-20", 500000]]), city("도쿄", [["2027-01-20", 200000]]), city("다낭", [["2026-12-02", 100000]])]), TODAY)!;
    expect(x.rows.map((r) => r.city)).toEqual(["방콕"]);
    expect(x.cityCount).toBe(1);
  });
});

describe("자료 없음 · 도시 6곳 미만 · 같은 값", () => {
  it("달력이 null 이면 판 없음", () => {
    expect(fareRank(null, TODAY)).toBeNull();
  });
  it("도시 목록이 비면 판 없음", () => {
    expect(fareRank({ fetchedOn: null, cities: [] }, TODAY)).toBeNull();
  });
  it("이번 달 출발이 하나도 없으면 판 없음 (다른 달만 있음)", () => {
    expect(fareRank(cal([city("방콕", [["2027-01-10", 300000]]), city("도쿄", [["2026-12-01", 200000]])]), TODAY)).toBeNull();
  });
  it("도시가 6곳보다 적으면 있는 만큼만", () => {
    const x = fareRank(cal([city("방콕", [["2026-12-10", 434000]]), city("도쿄", [["2026-12-12", 282000]])]), TODAY)!;
    expect(x.rows.map((r) => r.city)).toEqual(["도쿄", "방콕"]);
    expect(x.rows.map((r) => r.rank)).toEqual([1, 2]);
    expect(x.cityCount).toBe(2);
  });
  it("한 곳만이면 막대 100 · 최저 표시", () => {
    const x = fareRank(cal([city("방콕", [["2026-12-10", 434000]])]), TODAY)!;
    expect(x.rows[0]).toMatchObject({ rank: 1, lowest: true, barPct: 100 });
  });
  it("같은 값은 도시 이름 순", () => {
    const x = fareRank(cal([city("다낭", [["2026-12-10", 300000]]), city("나트랑", [["2026-12-10", 300000]])]), TODAY)!;
    expect(x.rows.map((r) => r.city)).toEqual(["나트랑", "다낭"]);
  });
  it("같은 도시의 같은 가격 여러 날은 한 줄", () => {
    const x = fareRank(cal([city("방콕", [["2026-12-10", 300000], ["2026-12-11", 300000], ["2026-12-12", 300000]])]), TODAY)!;
    expect(x.rows).toHaveLength(1);
  });
  it("달력 받은 순서와 상관없이 정렬", () => {
    const rev = cal([...ELEVEN.cities].reverse());
    expect(fareRank(rev, TODAY)!.rows.map((r) => r.price)).toEqual(fareRank(ELEVEN, TODAY)!.rows.map((r) => r.price));
  });
});
