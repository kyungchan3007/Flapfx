// 작업 0620 — 여행 타이밍 자주 묻는 질문 (화면과 FAQPage 가 같은 함수) · 값이 없는 문항은 뺌
import { describe, expect, it } from "vitest";
import { flightsFaq } from "./flights-faq";
import type { IndexPoint } from "./travel-index";

/** 2025년 1월 ~ 2026년 11월 · low 달만 낮음 · 마지막 달 값은 last */
const series = (low: number, last: number, prev = 110): IndexPoint[] =>
  Array.from({ length: 23 }, (_, i) => {
    const year = 2025 + Math.floor(i / 12);
    const month = (i % 12) + 1;
    const value = year === 2026 && month === 11 ? last : year === 2025 && month === 11 ? prev : month === low ? 90 : 120;
    return { period: `${year}-${String(month).padStart(2, "0")}`, value };
  });
const AIR = series(11, 100);
const TOUR = series(3, 115);
const Q = ["항공권은 몇 월이 가장 싼가요?", "국제항공료는 작년보다 올랐나요?", "해외단체여행비는 언제 싼가요?"];
const yearAnswer = (air: IndexPoint[]) => flightsFaq(air, null).find((i) => i.q === Q[1])?.a;

describe("flightsFaq", () => {
  it("세 문항 · 앞 둘 펼침 · 실제 요금이 아니라고 적음", () => {
    const items = flightsFaq(AIR, TOUR);
    expect(items.map((i) => [i.q, i.open])).toEqual([[Q[0], true], [Q[1], true], [Q[2], false]]);
    expect(items[0]!.a).toBe("통계청 국제항공료 지수의 최근 2년 같은 달 평균으로 보면 11월이 가장 낮습니다. 지수는 물가의 흐름이며 실제 항공권 요금이 아닙니다.");
    expect(items[2]!.a).toBe("통계청 해외단체여행비 지수의 최근 2년 같은 달 평균으로 보면 3월이 가장 낮습니다. 실제 상품 가격이 아니라 물가지수입니다.");
  });
  it("작년 같은 달보다 — 올랐음 · 내렸음 · 거의 같음 · 조사(으로 · 로)", () => {
    expect(yearAnswer(series(3, 113.3))).toBe("2026년 11월 국제항공료 지수는 113.3으로, 작년 같은 달보다 3.0% 올랐습니다. 2020년 평균을 100으로 본 값입니다.");
    expect(yearAnswer(series(3, 104.5))).toBe("2026년 11월 국제항공료 지수는 104.5로, 작년 같은 달보다 5.0% 내렸습니다. 2020년 평균을 100으로 본 값입니다.");
    expect(yearAnswer(series(3, 110.02))).toContain("작년 같은 달과 거의 같습니다");
    expect(yearAnswer(series(3, 109.98))).toContain("작년 같은 달과 거의 같습니다");
  });
  it("작년 같은 달 값이 없으면 둘째 문항만 뺌", () => {
    const noPrev = AIR.filter((p) => p.period !== "2025-11");
    expect(flightsFaq(noPrev, TOUR).map((i) => i.q)).toEqual([Q[0], Q[2]]);
  });
  it("지수 하나만 있으면 그 문항만 · 둘 다 없으면 없음", () => {
    expect(flightsFaq(AIR, null).map((i) => i.q)).toEqual([Q[0], Q[1]]);
    expect(flightsFaq(null, TOUR).map((i) => [i.q, i.open])).toEqual([[Q[2], true]]);
    expect(flightsFaq(null, null)).toEqual([]);
    expect(flightsFaq([], [])).toEqual([]);
  });
  it("열두 달이 안 되면 '자료가 있는 달 중' · 한 달뿐이면 달을 말하지 않음", () => {
    const few = series(3, 115).slice(0, 5);
    expect(flightsFaq(few, null)[0]!.a).toContain("보면 자료가 있는 달 중 3월이 가장 낮습니다.");
    expect(flightsFaq(few.slice(0, 1), null)).toEqual([]);
  });
});
