// 작업 0193 — 통화 상세 "이 통화 쓰는 나라 물가 보기" 가 그 통화를 쓰는 나라만 보여 줌 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 나라 판정은 공용 countriesOf(@hav/shared/travel) · 새 표 없음 · 물가 자료가 없는 나라는 noData 로 남김(지어내지 않음)
import { type PriceLevels } from "@hav/shared/prices";
import { travelBands } from "@hav/shared/travel";
import { describe, expect, it } from "vitest";
import { currencyFilter } from "./currency-filter";
import { routeStops } from "../route/price-route-view";

const rowOf = (country: string, relative: number) => ({ country, year: 2024, level: relative * 100, relative, source: "wb" });
// 유로 나라 중 핀란드(FIN)만 자료 없음 · 일본 · 미국 · 괌(USD · 자료 없음) · 마카오(통화 없음)
const LEVELS: PriceLevels = {
  base: "KOR",
  rows: ["JPN", "USA", "FRA", "DEU", "ITA", "ESP", "PRT", "NLD", "AUT", "GRC"].map((c, i) => rowOf(c, 0.6 + i * 0.1)),
};
const DATA = travelBands(LEVELS);
const filter = (code: string | null) => currencyFilter(DATA.bands, DATA.missing, code);
const isosOf = (r: ReturnType<typeof filter>) => (r.kind === "filtered" ? r.bands.flatMap((b) => b.rows.map((x) => x.country)).sort() : []);

describe("currencyFilter", () => {
  it("통화가 없으면(null) 거르지 않음 (all)", () => {
    expect(filter(null).kind).toBe("all");
  });

  it("유로 — 유로 쓰는 나라만 (자료 있는 8곳) · 핀란드는 자료 없음으로 남음 · 일본 · 미국은 없음", () => {
    const r = filter("EUR");
    expect(r.kind).toBe("filtered");
    expect(isosOf(r)).toEqual(["AUT", "DEU", "ESP", "FRA", "GRC", "ITA", "NLD", "PRT"]);
    if (r.kind === "filtered") {
      expect(r.noData).toEqual(["FIN"]);
      expect(r.code).toBe("EUR");
      expect(r.notice).toBe("유로를 쓰는 나라 9곳");
    }
  });

  it("엔화 — 나라 하나 (일본) · 안내 '엔화를 쓰는 나라 1곳'", () => {
    const r = filter("JPY");
    expect(isosOf(r)).toEqual(["JPN"]);
    if (r.kind === "filtered") {
      expect(r.noData).toEqual([]);
      expect(r.notice).toBe("엔화를 쓰는 나라 1곳");
    }
  });

  it("달러 — 미국(자료 있음) · 괌(자료 없음)", () => {
    const r = filter("USD");
    expect(isosOf(r)).toEqual(["USA"]);
    if (r.kind === "filtered") {
      expect(r.noData).toEqual(["GUM"]);
      expect(r.notice).toBe("달러를 쓰는 나라 2곳");
    }
  });

  it("묶음 안에 걸러진 나라가 없으면 그 묶음은 뺌", () => {
    const r = filter("JPY");
    if (r.kind === "filtered") expect(r.bands.every((b) => b.rows.length > 0)).toBe(true);
  });

  it("쓰는 나라는 있지만 물가 자료가 모두 없으면 bands 가 비고 noData 만 (지어내지 않음)", () => {
    const empty = currencyFilter([], ["FIN"], "EUR");
    expect(empty.kind).toBe("filtered");
    if (empty.kind === "filtered") {
      expect(empty.bands).toEqual([]);
      expect(empty.noData).toContain("FIN");
    }
  });
});

// e2e prices-route "통화로 거르기" 에서 옮김 (작업 0510)
describe("통화별 물가 노선 — 정거장은 걸러진 목록의 맨 위 나라들 + 한국", () => {
  it("유로: 구간마다 맨 위 두 나라 + 한국 · 값 순서 · 다른 통화 나라 없음", () => {
    const r = filter("EUR");
    if (r.kind !== "filtered") throw new Error("거른 목록이 아님");
    const top = r.bands.flatMap((b) => b.rows.slice(0, 2));
    const stops = routeStops(r.bands);
    const expected = [...top.map((x) => ({ name: x.name, value: Math.round(x.relative * 100) })), { name: "한국", value: 100 }].sort((a, b) => a.value - b.value);
    expect(stops.map((s) => s.value)).toEqual(expected.map((e) => e.value));
    expect(stops.map((s) => s.name).sort()).toEqual(expected.map((e) => e.name).sort());
    expect(stops.map((s) => s.name)).not.toContain("일본");
  });
});
