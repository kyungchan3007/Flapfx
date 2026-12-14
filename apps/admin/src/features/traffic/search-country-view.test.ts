// 작업 0566 — 어드민 유입 화면 "검색에서 고른 나라" 표의 계산 (순수 함수 · 그리기는 search-country-table.tsx)
import { describe, expect, it } from "vitest";
import { searchCountryViews } from "./search-country-view";

const data = (countries: { code: string; count: number }[]) => ({ from: "2026-11-16", to: "2026-12-13", countries });

describe("searchCountryViews", () => {
  it("횟수 많은 순 · 같으면 코드 글자순 · 한국어 이름 · 쉼표", () => {
    expect(searchCountryViews(data([{ code: "VNM", count: 2 }, { code: "JPN", count: 1234 }, { code: "THA", count: 2 }]))).toEqual([
      { code: "JPN", name: "일본", countText: "1,234" },
      { code: "THA", name: "태국", countText: "2" },
      { code: "VNM", name: "베트남", countText: "2" },
    ]);
  });

  it("모르는 코드는 코드 그대로 (객체 기본 속성 이름과 같아도)", () => {
    expect(searchCountryViews(data([{ code: "XYZ", count: 2 }, { code: "constructor", count: 1 }]))?.map((r) => r.name)).toEqual(["XYZ", "constructor"]);
  });

  it("자료가 없으면 null · 받은 목록이 비면 빈 배열", () => {
    expect(searchCountryViews(null)).toBeNull();
    expect(searchCountryViews(data([]))).toEqual([]);
  });
});
