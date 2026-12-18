// 작업 0619 — 통화별 물가 페이지의 첫 제목은 그 통화를 쓰는 나라 기준
import { countriesOf } from "@hav/shared/travel";
import { describe, expect, it } from "vitest";
import { currencyHeadline, headerView, pricesHeadline } from "./prices-copy";

const row = (country: string, name: string, relative: number) => ({ country, name, relative, year: 2025 });
const JPN = row("JPN", "일본", 1.12);
const FRA = row("FRA", "프랑스", 0.95);
const PRT = row("PRT", "포르투갈", 0.8);

describe("currencyHeadline", () => {
  it("값 있는 나라 1곳 — 그 나라 문장 (비쌈 · 저렴 · 비슷함)", () => {
    expect(currencyHeadline("엔화", [JPN], 0)).toBe("엔화 쓰는 일본은 한국보다 12% 비쌉니다");
    expect(currencyHeadline("바트", [row("THA", "태국", 0.62)], 0)).toBe("바트 쓰는 태국은 한국보다 38% 저렴합니다");
    expect(currencyHeadline("유로", [row("FRA", "프랑스", 1.04)], 0)).toBe("유로 쓰는 프랑스는 한국과 물가가 비슷합니다");
  });
  it("여러 곳 · 모두 값이 있으면 가장 저렴한 나라 · 조사 이/가", () => {
    expect(currencyHeadline("유로", [FRA, PRT], 0)).toBe("유로 쓰는 나라 중 포르투갈이 가장 저렴합니다");
    expect(currencyHeadline("유로", [PRT, row("GRC", "그리스", 0.7)], 0)).toBe("유로 쓰는 나라 중 그리스가 가장 저렴합니다");
  });
  it("값이 없는 나라가 있으면 '가장 저렴' 이라 하지 않음", () => {
    expect(currencyHeadline("유로", [FRA, PRT], 1)).toBe("유로 쓰는 포르투갈은 한국보다 20% 저렴합니다");
  });
  it("값 있는 나라가 없으면 통화 이름만", () => {
    expect(currencyHeadline("엔화", [], 1)).toBe("엔화 쓰는 나라 물가");
  });
});

describe("headerView — 첫 면의 나라 줄과 제목", () => {
  const IND = row("IND", "인도", 0.37);

  it("전체 페이지는 지금과 같음", () => {
    expect(headerView(null, [JPN, IND])).toEqual({ rows: [JPN, IND], title: pricesHeadline([JPN, IND])!.title });
    expect(headerView(null, [])).toEqual({ rows: [], title: null });
  });
  it("통화별 페이지는 그 통화 나라만 — /prices/currency/JPY 의 첫 제목이 인도가 아님", () => {
    expect(headerView("JPY", [JPN, IND])).toEqual({ rows: [JPN], title: "엔화 쓰는 일본은 한국보다 12% 비쌉니다" });
  });
  it("그 통화 나라의 값이 일부 · 전부 없는 경우", () => {
    expect(countriesOf("EUR").length).toBeGreaterThan(1);
    expect(headerView("EUR", [FRA, IND]).title).toBe("유로 쓰는 프랑스는 한국과 물가가 비슷합니다");
    expect(headerView("JPY", [IND])).toEqual({ rows: [], title: "엔화 쓰는 나라 물가" });
  });
});
