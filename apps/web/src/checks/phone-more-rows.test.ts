// 작업 0642 (#933) — 홈 · 여행 타이밍 · 예산 여행지의 휴대폰 "더 보기" 줄 목록 (자료 없음 · 일부만 · 모두)
import { describe, expect, it } from "vitest";
import { PHONE_CITIES, budgetMoreRows } from "../features/budget/budget-more";
import { flightsMoreRows } from "../features/flights/flights-more";
import { homeMoreRows } from "../features/home/more/home-more";

describe("homeMoreRows — 항공료가 싼 달", () => {
  it("지수가 준비되지 않으면 줄 없음", () => expect(homeMoreRows(false, 8)).toEqual([]));

  it("도시 수는 순위의 실제 값", () => expect(homeMoreRows(true, 7)).toEqual([{ id: "year", title: "항공료가 싼 달", note: "12달 지수 · 도시 7곳" }]));

  it("순위가 없으면 도시 수를 지어내지 않음", () => expect(homeMoreRows(true, null)[0].note).toBe("12달 지수"));
});

describe("flightsMoreRows — 접은 네 칸", () => {
  const ids = (window: boolean, airfare: boolean, yoy: boolean) => flightsMoreRows({ window, airfare, yoy }).map((r) => r.id);

  it("모두 있으면 네 줄 · 이름", () => {
    expect(flightsMoreRows({ window: true, airfare: true, yoy: true }).map((r) => r.title)).toEqual(["달마다 항공료 지수", "출발일별 가격", "가장 싼 요일", "작년과 비교"]);
  });

  it("자료가 있는 것만", () => {
    expect(ids(true, false, true)).toEqual(["window", "yoy"]);
    expect(ids(false, true, false)).toEqual(["days", "week"]);
    expect(ids(false, false, false)).toEqual([]);
  });
});

describe("budgetMoreRows — N곳 모두 보기", () => {
  it("보이는 곳은 다섯", () => expect(PHONE_CITIES).toBe(5));

  it.each([0, 1, 5])("%i곳이면 줄 없음", (total) => expect(budgetMoreRows(total)).toEqual([]));

  it.each([6, 21])("%i곳이면 N 은 실제 수", (total) => expect(budgetMoreRows(total)).toEqual([{ id: "all", title: `${total}곳 모두 보기`, note: "예산 안 · 예산을 넘는 곳까지" }]));
});
