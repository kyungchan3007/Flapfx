// 작업 0620 — 직구 세금 자주 묻는 질문 · 받은 자료가 아닌 규칙 (근거 docs/domain/import-calc.md)
import { describe, expect, it } from "vitest";
import { DUTY_FREE_USD } from "@/shared/customs/rules";
import { calcFaq } from "./calc-faq";

describe("calcFaq", () => {
  const items = calcFaq();
  it("세 문항 · 앞 둘 펼침", () => {
    expect(items.map((i) => [i.q, i.open])).toEqual([["해외직구 면세 한도는 얼마인가요?", true], ["과세환율과 매매기준율은 무엇이 다른가요?", true], ["같은 날 여러 개 사면 세금이 합쳐지나요?", false]]);
  });
  it("면세 한도는 rules 값 — 목록통관 미국 200 · 그 밖 150 · 일반 수입신고 150 · 현지 세금과 배송비 포함", () => {
    expect(DUTY_FREE_USD).toEqual({ "us-list": 200, other: 150 });
    expect(items[0]!.a).toContain("미국에서 목록통관으로 들어오는 물건은 물품가격 200달러까지 면세입니다.");
    expect(items[0]!.a).toContain("다른 나라는 150달러까지입니다.");
    expect(items[0]!.a).toContain("일반 수입신고를 하면 150달러까지입니다.");
    expect(items[0]!.a).toContain("현지 세금과 현지 배송비가 들어갑니다.");
  });
  it("과세환율은 관세청 주간 · 합산 과세는 같은 판매자 · 같은 날 · 한 운송장", () => {
    expect(items[1]!.a).toMatch(/과세환율은 관세청이 주마다 정하며.*매매기준율은 은행이/);
    for (const s of ["같은 판매자", "같은 날", "한 운송장", "합쳐"]) expect(items[2]!.a).toContain(s);
  });
});
