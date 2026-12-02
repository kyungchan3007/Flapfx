// 작업 0432 (#551) — 도착지 줄 링크의 접근 이름 (끝 상태 값 · 값이 없는 부분은 생략 · 숫자를 지어내지 않음)
import { describe, expect, it } from "vitest";
import { rowLinkLabel } from "./row-link-label";

const full = { flagLabel: "일본 국기", city: "도쿄", currencyLabel: "엔 100", rateText: "824원", pinText: "하위 0% · 낮음", note: null };

describe("rowLinkLabel", () => {
  it("국기 · 도시 · 통화 · 금액 · 신호 글 순서로 공백 한 칸씩 잇는다", () => {
    expect(rowLinkLabel(full)).toBe("일본 국기 도쿄 엔 100 824원 하위 0% · 낮음");
  });
  it("신호 글이 있으면 note 는 쓰지 않는다", () => {
    expect(rowLinkLabel({ ...full, note: "신호 없음" })).toBe("일본 국기 도쿄 엔 100 824원 하위 0% · 낮음");
  });
  it("신호 글이 없으면 note 를 쓴다", () => {
    expect(rowLinkLabel({ ...full, pinText: null, note: "신호 없음" })).toBe("일본 국기 도쿄 엔 100 824원 신호 없음");
  });
  it("금액이 없으면 그 부분만 빠진다 (0원 같은 숫자를 지어내지 않음)", () => {
    const label = rowLinkLabel({ ...full, rateText: null, pinText: null, note: "환율 없음" });
    expect(label).toBe("일본 국기 도쿄 엔 100 환율 없음");
    expect(label).not.toMatch(/null|undefined|NaN|0원/);
  });
  it("신호 글 · note 둘 다 없으면 거기까지만", () => {
    expect(rowLinkLabel({ ...full, pinText: null, note: null })).toBe("일본 국기 도쿄 엔 100 824원");
  });
  it("빈 문자열 · 공백뿐인 값도 생략하고 이음 공백이 겹치지 않는다", () => {
    expect(rowLinkLabel({ ...full, currencyLabel: "", rateText: "  ", pinText: null, note: null })).toBe("일본 국기 도쿄");
    expect(rowLinkLabel({ ...full, city: " 도쿄 " })).toBe("일본 국기 도쿄 엔 100 824원 하위 0% · 낮음");
  });
  it("모든 값이 비면 빈 문자열", () => {
    expect(rowLinkLabel({ flagLabel: "", city: "", currencyLabel: "", rateText: null, pinText: null, note: null })).toBe("");
  });
});
