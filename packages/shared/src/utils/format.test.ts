import { describe, expect, it } from "vitest";
import { isoDaysBefore, kstMonthDay } from "./date";
import { monthDayText, numberText, signedPct, stripNumberText, wonText } from "./format";

describe("글자로 바꾸기 (작업 0136)", () => {
  it("숫자는 쉼표 · 소수 자릿수는 옵션대로", () => {
    expect(numberText(1234567)).toBe("1,234,567");
    expect(numberText(1234.567, { maximumFractionDigits: 2 })).toBe("1,234.57");
  });
  it("변화율은 오르면 + · 내리면 그대로 -", () => {
    expect(signedPct(0.8)).toBe("+0.8%");
    expect(signedPct(-1.94)).toBe("-1.9%");
    expect(signedPct(0)).toBe("0.0%");
  });
  it("날짜는 앞의 0 없이", () => {
    expect(monthDayText("2026-01-05")).toBe("1월 5일");
  });
  it("입력 글자의 쉼표 · 빈칸만 뺌", () => {
    expect(stripNumberText(" 12,345.6 ")).toBe("12345.6");
  });
  it("한국 날짜 · 며칠 전", () => {
    expect(kstMonthDay("2026-10-30T15:00:00.000Z")).toBe("10월 31일");
    expect(isoDaysBefore(30, new Date("2026-11-05T00:00:00Z"))).toBe("2026-10-06");
  });
});

// 작업 0433 — 환율 원 표기: 100 이상은 반올림 정수 · 100 미만은 소수 첫째 자리 · 끝자리 0 은 쓰지 않음 (작업 0287 규칙 · 바닥 환율 띠가 통화 상세에도 보여 THB 39.00 이 "39.0원" 으로 보였음)
describe("wonText (작업 0433)", () => {
  it("끝자리 0 은 쓰지 않음 — 39 · 39.00 · 39.04 는 39원", () => {
    expect(wonText(39)).toBe("39원");
    expect(wonText(39.0)).toBe("39원");
    expect(wonText(39.04)).toBe("39원");
  });
  it("100 미만은 소수 첫째 자리까지 — 39.5 · 39.84 → 39.8 · 9.96 은 반올림해 10원", () => {
    expect(wonText(39.5)).toBe("39.5원");
    expect(wonText(39.84)).toBe("39.8원");
    expect(wonText(9.96)).toBe("10원");
    expect(wonText(0.5)).toBe("0.5원");
  });
  it("100 이상은 반올림 정수 · 쉼표 — 소수 글자 없음", () => {
    expect(wonText(100)).toBe("100원");
    expect(wonText(823.82)).toBe("824원");
    expect(wonText(1234.5)).toBe("1,235원");
    expect(wonText(99.96)).toBe("100원");
  });
  it("어떤 값에서도 '.0원' 모양이 나오지 않음", () => {
    for (let i = 0; i < 2000; i++) expect(wonText(i / 20), String(i / 20)).not.toMatch(/\.0원$/);
  });
  it("숫자가 아닌 값은 지어내지 않음 — NaN 은 '원' 앞에 숫자 글이 없음", () => {
    expect(wonText(Number.NaN)).not.toMatch(/\d/);
  });
});
