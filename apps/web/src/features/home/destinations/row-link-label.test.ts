// 작업 0432 (#551) · 0471 (#604) — 도착지 줄 링크의 접근 이름: 보이는 글(도시부터)로 시작 · 나라는 맨 뒤 ' · ' (값이 없는 부분은 생략 · 숫자를 지어내지 않음)
import { describe, expect, it } from "vitest";
import { rowLinkLabel } from "./row-link-label";

const full = { flagLabel: "일본 국기", city: "도쿄", currencyLabel: "엔 100", rateText: "824원", pinText: "하위 0% · 낮음", note: null };

describe("rowLinkLabel", () => {
  it("도시 · 통화 · 금액 · 신호 글 순서로 잇고 나라를 ' · ' 뒤에 붙인다 ('국기' 글은 뺌)", () => {
    expect(rowLinkLabel(full)).toBe("도쿄 엔 100 824원 하위 0% · 낮음 · 일본");
  });
  it("신호 글이 있으면 note 는 쓰지 않는다", () => {
    expect(rowLinkLabel({ ...full, note: "신호 없음" })).toBe("도쿄 엔 100 824원 하위 0% · 낮음 · 일본");
  });
  it("신호 글이 없으면 note 를 쓴다", () => {
    expect(rowLinkLabel({ ...full, pinText: null, note: "신호 없음" })).toBe("도쿄 엔 100 824원 신호 없음 · 일본");
  });
  it("금액이 없으면 그 부분만 빠진다 (0원 같은 숫자를 지어내지 않음)", () => {
    const label = rowLinkLabel({ ...full, rateText: null, pinText: null, note: "환율 없음" });
    expect(label).toBe("도쿄 엔 100 환율 없음 · 일본");
    expect(label).not.toMatch(/null|undefined|NaN|0원/);
  });
  it("신호 글 · note 둘 다 없으면 거기까지만", () => {
    expect(rowLinkLabel({ ...full, pinText: null, note: null })).toBe("도쿄 엔 100 824원 · 일본");
  });
  it("빈 문자열 · 공백뿐인 값도 생략하고 이음 공백이 겹치지 않는다", () => {
    expect(rowLinkLabel({ ...full, currencyLabel: "", rateText: "  ", pinText: null, note: null })).toBe("도쿄 · 일본");
    expect(rowLinkLabel({ ...full, city: " 도쿄 " })).toBe("도쿄 엔 100 824원 하위 0% · 낮음 · 일본");
  });
  it("모든 값이 비면 빈 문자열", () => {
    expect(rowLinkLabel({ flagLabel: "", city: "", currencyLabel: "", rateText: null, pinText: null, note: null })).toBe("");
  });
  it("도시 이름이 나라 이름과 같으면 뒤에 한 번 더 붙이지 않는다 (작업 0471)", () => {
    expect(rowLinkLabel({ ...full, flagLabel: "싱가포르 국기", city: "싱가포르" })).toBe("싱가포르 엔 100 824원 하위 0% · 낮음");
  });
});
