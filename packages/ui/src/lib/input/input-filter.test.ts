// 작업 0463 — 입력칸 거르기 · 자동 쉼표 · 커서 · 검색칸 숫자 지우기
import { describe, expect, it } from "vitest";
import { DAYS, MONEY, NO_DIGITS, RATE, WON, filterInput, filterText, limitNote, overLimit } from "./input-filter";

describe("filterText — 숫자 칸", () => {
  it("글자 · 기호는 지우고 천 단위 쉼표", () => {
    expect(filterText("1a-$e", MONEY)).toBe("1");
    expect(filterText("abc", MONEY)).toBe("");
    expect(filterText("1234567", MONEY)).toBe("1,234,567");
    expect(filterText("1234.5", MONEY)).toBe("1,234.5");
    expect(filterText("1,23,4", MONEY)).toBe("1,234");
  });
  it("붙여 넣기 예 (요청 원문)", () => {
    expect(filterText("$1,234.50", MONEY)).toBe("1,234.50");
    expect(filterText("1 234 567원", MONEY)).toBe("1,234,567");
  });
  it("소수점은 하나 · '.' 와 '12.' 는 그대로 · 소수 쪽에는 쉼표 없음", () => {
    expect(filterText("1.2.3", MONEY)).toBe("1.23");
    expect(filterText(".", MONEY)).toBe(".");
    expect(filterText("12.", MONEY)).toBe("12.");
    expect(filterText("0.123456", MONEY)).toBe("0.123456");
  });
  it("칸별 규칙 — 관세율(쉼표 없음) · 예산(정수 · 쉼표) · 일수(숫자만)", () => {
    expect(filterText("1,234.5%", RATE)).toBe("1234.5");
    expect(filterText("1234.567원", WON)).toBe("1,234,567");
    expect(filterText("1a.-0,0", DAYS)).toBe("100");
  });
});

describe("filterText — 검색칸", () => {
  it("숫자만 지움 · 한글 · 영어 · 띄어쓰기 · 기호는 그대로", () => {
    expect(filterText("1U2S3D4", NO_DIGITS)).toBe("USD");
    expect(filterText("도쿄 2026 trip-a", NO_DIGITS)).toBe("도쿄  trip-a");
    expect(filterText("ㄷㅗ", NO_DIGITS)).toBe("ㄷㅗ");
  });
});

describe("filterInput — 커서 위치", () => {
  it("끝에서 치면 쉼표가 생겨도 끝", () => {
    expect(filterInput("1234", 4, MONEY)).toEqual({ value: "1,234", caret: 5 });
  });
  it("가운데를 지우면 그 자리 (1,23|,567 → 123|,567)", () => {
    expect(filterInput("1,23,567", 4, MONEY)).toEqual({ value: "123,567", caret: 3 });
  });
  it("가운데에 걸러지는 글자를 치면 커서 그대로", () => {
    expect(filterInput("1,2a34", 4, MONEY)).toEqual({ value: "1,234", caret: 3 });
    expect(filterInput("US1D", 3, NO_DIGITS)).toEqual({ value: "USD", caret: 2 });
  });
  it("맨 앞은 맨 앞", () => {
    expect(filterInput("a1234", 0, MONEY)).toEqual({ value: "1,234", caret: 0 });
  });
});

describe("최대 입력값 — overLimit · limitNote (작업 0463 추가)", () => {
  it("금액 — 정수 10자리 · 소수 2자리", () => {
    expect(overLimit("9,999,999,999.99", MONEY)).toBeNull();
    expect(overLimit("10,000,000,000", MONEY)).toBe("max");
    expect(overLimit("9".repeat(20), MONEY)).toBe("max");
    expect(overLimit("1.255", MONEY)).toBe("decimals");
    expect(overLimit("12.", MONEY)).toBeNull();
    expect(overLimit(".", MONEY)).toBeNull();
    expect(overLimit("", MONEY)).toBeNull();
  });
  it("관세율 100 · 예산 999,999,999 · 일수 365", () => {
    expect(overLimit("100", RATE)).toBeNull();
    expect(overLimit("99.99", RATE)).toBeNull();
    expect(overLimit("101", RATE)).toBe("max");
    expect(overLimit("100.01", RATE)).toBe("max");
    expect(overLimit("1.255", RATE)).toBe("decimals");
    expect(overLimit("999,999,999", WON)).toBeNull();
    expect(overLimit("1,000,000,000", WON)).toBe("max");
    expect(overLimit("365", DAYS)).toBeNull();
    expect(overLimit("366", DAYS)).toBe("max");
  });
  it("검색칸은 한도 없음", () => {
    expect(overLimit("a".repeat(50), NO_DIGITS)).toBeNull();
  });
  it("안내 글", () => {
    expect(limitNote(MONEY, "max")).toBe("최대 9,999,999,999까지");
    expect(limitNote(RATE, "max")).toBe("최대 100까지");
    expect(limitNote(DAYS, "max")).toBe("최대 365까지");
    expect(limitNote(MONEY, "decimals")).toBe("소수점 아래 2자리까지");
  });
});
