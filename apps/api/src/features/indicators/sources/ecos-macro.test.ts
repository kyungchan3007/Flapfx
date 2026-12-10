// 작업 0535 (#733) — 환율 흐름 설명용 ECOS 월간 지표 6개 · 응답 읽기 (원값 그대로: 음수 · 0 허용)
import { describe, expect, it } from "vitest";
import { MACRO_REAL, macroOk, macroRow } from "../fixtures/ecos-macro-json";
import { ECOS_BAD_KEY, ECOS_NO_DATA } from "../fixtures/ecos-json";
import { ECOS_MACRO_SERIES, parseEcosMacro } from "./ecos-macro";

const byPeriod = (rows: { period: string; value: number }[]) => [...rows].sort((a, b) => a.period.localeCompare(b.period)).map((r) => [r.period, r.value]);
const rows = (item: string, list: [string, string | null][]) => macroOk(list.map(([time, value]) => macroRow("301Y013", item, time, value)));

describe("ECOS_MACRO_SERIES", () => {
  it("지표 6개 · 표 · 항목 코드", () => {
    expect(ECOS_MACRO_SERIES).toHaveLength(6);
    expect(ECOS_MACRO_SERIES.map(({ series, table, item }) => [series, table, item])).toEqual(
      expect.arrayContaining([
        ["ecos-macro:kr-base-rate", "722Y001", "0101000"],
        ["ecos-macro:us-policy-rate", "902Y006", "US"],
        ["ecos-macro:current-account", "301Y013", "000000"],
        ["ecos-macro:foreign-portfolio", "301Y013", "BOPF22000000"],
        ["ecos-macro:kr-cpi", "902Y008", "KR"],
        ["ecos-macro:us-cpi", "902Y008", "US"],
      ]),
    );
  });
});

describe("parseEcosMacro", () => {
  it("실제 응답: YYYY-MM 과 받은 값 그대로 (음수 · 소수)", () => {
    expect(byPeriod(parseEcosMacro(MACRO_REAL["ecos-macro:foreign-portfolio"], "BOPF22000000"))).toEqual([["2026-08", -4847.7], ["2026-09", -13809.4], ["2026-10", -17396.9]]);
    expect(byPeriod(parseEcosMacro(MACRO_REAL["ecos-macro:us-policy-rate"], "US"))).toEqual([["2026-08", 3.625], ["2026-09", 3.875], ["2026-10", 3.875]]);
  });
  it("0 · 쉼표가 있는 수 · 쉼표가 있는 음수", () => {
    expect(byPeriod(parseEcosMacro(rows("US", [["202601", "0"], ["202602", "61,457.5"], ["202603", "-1,234"]]), "US"))).toEqual([["2026-01", 0], ["2026-02", 61457.5], ["2026-03", -1234]]);
  });
  it("빈 값 · 숫자가 아닌 값 · 달이 아닌 시점은 행을 만들지 않음", () => {
    const dirty = rows("US", [["202601", null], ["202602", ""], ["202603", "  "], ["202604", "-"], ["202605", "N/A"], ["202606", "1.2.3"], ["2026", "1"], ["202613", "1"], ["202607", "5"]]);
    expect(byPeriod(parseEcosMacro(dirty, "US"))).toEqual([["2026-07", 5]]);
  });
  it("다른 항목 코드 줄은 버림", () => {
    const mixed = macroOk([macroRow("902Y008", "KR", "202610", "120.73"), macroRow("902Y008", "US", "202610", "154.78")]);
    expect(byPeriod(parseEcosMacro(mixed, "US"))).toEqual([["2026-10", 154.78]]);
  });
  it("빈 목록은 빈 배열 · 오류 응답 · 모양이 다르면 실패", () => {
    expect(parseEcosMacro(macroOk([]), "US")).toEqual([]);
    for (const bad of [ECOS_NO_DATA, ECOS_BAD_KEY, {}, null, { StatisticSearch: {} }]) expect(() => parseEcosMacro(bad, "US"), JSON.stringify(bad)).toThrow();
  });
});
