// 작업 0592 (#840) 환율 고시 기준 · 실시간 시세 미반영 — 출처 셋 × 한 줄 답 · 환전 칸 출처 줄 · 홈 카드
import { describe, expect, it } from "vitest";
import { NOT_LIVE, noticeBasis, noticeCardLine, noticeDate, noticeSourceLine } from "./notice";

const rate = (source: "koreaexim" | "ecos" | "frankfurter") => ({ date: "2026-12-16", source });

describe("고시 기준 문구", () => {
  it("날짜는 받은 기준일의 MM-DD", () => {
    expect([noticeDate("2026-12-16"), noticeDate("2027-01-04")]).toEqual(["12-16", "01-04"]);
  });

  it.each([
    ["수출입은행", "koreaexim", "12-16 오전 고시", "12-16 오전 고시", "오전 고시 환율 · 실시간 시세 미반영"],
    ["한국은행 ECOS(고시라 하지 않음)", "ecos", "12-16 한국은행 ECOS", "12-16", "한국은행 환율 · 실시간 시세 미반영"],
    ["예비(공개 환율 · 고시가 아님)", "frankfurter", "12-16", "12-16", "공개 환율 · 실시간 시세 미반영"],
  ] as const)("%s", (_name, source, basis, line, card) => {
    expect(noticeBasis(rate(source))).toBe(basis);
    expect(noticeSourceLine(rate(source))).toBe(line);
    expect(noticeCardLine(source)).toBe(card);
  });

  it("ECOS 문구 어디에도 '고시' 없음 (값은 서울외국환중개 작성 · 한국은행 통계)", () => {
    expect([noticeBasis(rate("ecos")), noticeSourceLine(rate("ecos")), noticeCardLine("ecos")].join(" ")).not.toContain("고시");
  });

  it("송금 줄 아래 한 줄", () => {
    expect(NOT_LIVE).toBe("실시간 시세 미반영");
  });
});
