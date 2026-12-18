// 작업 0620 — 예산 여행 자주 묻는 질문 · 답의 곳 수 · 금액 · 날짜는 화면 순위와 같은 값
import { describe, expect, it } from "vitest";
import { budgetFaq, budgetPageFaq } from "./budget-faq";
import { DEFAULT_DAILY, rankBudget } from "./budget-rank";
import { CALENDAR, LEVELS } from "./budget.fixture";

const PLACES = /갈 수 있는 해외여행지는 어디인가요\?$/;
const ask = (budget: number, daily = DEFAULT_DAILY, calendar = CALENDAR) => budgetFaq(rankBudget({ calendar, levels: LEVELS, budget, daily }), budget, daily);
const places = (budget: number) => ask(budget).find((i) => PLACES.test(i.q))!;
const rows = rankBudget({ calendar: CALENDAR, levels: LEVELS, budget: 1_000_000, daily: DEFAULT_DAILY }).rows;
const named = (n: number) => rows.slice(0, n).map((r) => `${r.city} ${r.totalText}`).join(", ");
const TAIL = "왕복 항공권 최저가와 7일 체류비를 더한 어림값입니다.";

describe("budgetFaq", () => {
  it("세 문항 · 앞 둘 펼침 · 질문의 금액은 고른 예산", () => {
    expect(ask(1_000_000).map((i) => [i.q, i.open])).toEqual([["100만원으로 갈 수 있는 해외여행지는 어디인가요?", true], ["체류비는 어떻게 계산하나요?", true], ["항공권 가격은 언제 기준인가요?", false]]);
    expect(places(2_000_000).q).toBe("200만원으로 갈 수 있는 해외여행지는 어디인가요?");
  });
  it("3곳 이상 — 곳 수는 모두 · 이름은 싼 셋", () => {
    expect(places(1_000_000).a).toBe(`12월 9일 기준 4곳이며, 가장 싼 곳은 ${named(3)} 순입니다. ${TAIL}`);
  });
  it("2곳 · 1곳 · 0곳", () => {
    expect(places(rows[1]!.total).a).toBe(`12월 9일 기준 2곳이며, 가장 싼 곳은 ${named(2)} 순입니다. ${TAIL}`);
    expect(places(rows[0]!.total).a).toBe(`12월 9일 기준 1곳이며, ${named(1)}입니다. ${TAIL}`);
    expect(places(500_000).a).toBe(`예산 안에 드는 곳이 없습니다. 가장 싼 곳은 ${rows[0]!.city}이며 합계는 ${rows[0]!.totalText}입니다. ${TAIL}`);
  });
  it("체류비 — 화면의 하루 금액", () => {
    expect(ask(1_000_000)[1]!.a).toContain("하루 10만원에 나라별 물가 수준을 곱해 7일치를 더합니다.");
    expect(ask(1_000_000, 200_000)[1]!.a).toContain("하루 20만원에");
  });
  it("받은 날 — 하루 · 같은 달 여러 날 · 달이 다름", () => {
    const on = (days: string[]) => ask(1_000_000, DEFAULT_DAILY, { ...CALENDAR, cities: CALENDAR.cities.map((c, i) => ({ ...c, fetchedOn: days[i % days.length]! })) })[2]!.a;
    expect(on(["2026-12-09"])).toBe("인천 출발 1주 왕복 최저가이며, 12월 9일에 받은 값입니다.");
    expect(on(["2026-12-15", "2026-12-17"])).toBe("인천 출발 1주 왕복 최저가이며, 12월 15일부터 17일 사이에 받은 값입니다.");
    expect(on(["2026-11-30", "2026-12-28"])).toBe("인천 출발 1주 왕복 최저가이며, 11월 30일부터 12월 28일 사이에 받은 값입니다.");
  });
  it("자료를 받지 못하면 첫째 · 셋째 문항을 뺌 — 숫자를 만들지 않음", () => {
    for (const data of [{ calendar: null, levels: LEVELS }, { calendar: CALENDAR, levels: null }]) {
      expect(budgetPageFaq(data).map((i) => i.q)).toEqual(["체류비는 어떻게 계산하나요?"]);
    }
  });
  it("구조화 자료(처음 열 때) = 같은 금액의 화면 문항 · 금액 페이지는 그 금액", () => {
    const data = { calendar: CALENDAR, levels: LEVELS };
    expect(budgetPageFaq(data)).toEqual(ask(1_000_000));
    expect(budgetPageFaq(data, 2_000_000)).toEqual(ask(2_000_000));
  });
});
