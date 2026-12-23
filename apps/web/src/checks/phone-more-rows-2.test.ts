// 작업 0643 (#935) — 휴대폰 통화 상세 · 여행 물가 · 직구 계산: 더 보기 줄 목록 · 수입물가 달 · 주소(#) 판정
import { describe, expect, it } from "vitest";
import { detailRows } from "../features/currencies/detail/more-rows";
import { calcRows, latestIndexMonth } from "../features/import-calc/calc-rows";
import { priceRows } from "../features/prices/price-rows";
import { hashOpens } from "../shared/more/use-more-hash";

describe("detailRows — 통화 상세", () => {
  const ids = (history: boolean, drivers: boolean, count: number) => detailRows({ history, drivers, count }).map((r) => r.id);

  it("모두 있으면 네 줄 · 둘러보기 설명의 수는 실제 값", () => {
    const rows = detailRows({ history: true, drivers: true, count: 31 });
    expect(rows.map((r) => r.title)).toEqual(["실제로 바꿀 때", "1년 흐름", "환율과 함께 보는 지표", "다른 통화 둘러보기"]);
    expect(rows[3].note).toBe("31개 통화 비교");
  });

  it("자료가 있는 것만 (1년 기록 없음 · 달러가 아닌 통화 · 목록 없음)", () => {
    expect(ids(false, true, 3)).toEqual(["converter", "drivers", "browse"]);
    expect(ids(true, false, 3)).toEqual(["converter", "year", "browse"]);
    expect(ids(false, false, 0)).toEqual(["converter"]);
  });
});

describe("priceRows — 여행 물가", () => {
  const ids = (budget: boolean, bands: boolean) => priceRows({ budget, bands }).map((r) => r.id);

  it("자료가 있는 것만", () => {
    expect(ids(true, true)).toEqual(["budget", "bands"]);
    expect(ids(false, true)).toEqual(["bands"]);
    expect(ids(true, false)).toEqual(["budget"]);
    expect(ids(false, false)).toEqual([]);
  });

  it("#budget 으로 여는 줄은 예산 하나", () => expect(priceRows({ budget: true, bands: true }).map((r) => r.hash)).toEqual(["budget", undefined]));
});

describe("calcRows — 직구 계산", () => {
  it("모두 있으면 두 줄 · 달은 지수의 달", () => {
    const rows = calcRows({ rates: true, month: 10, customs: true });
    expect(rows.map((r) => [r.id, r.note, r.hash])).toEqual([
      ["detail", "국제 배송비 · 관세율", undefined],
      ["import", "10월 지수와 환율", "customs"],
    ]);
  });

  it("지수 없이 과세환율만 있으면 달을 지어내지 않음", () => expect(calcRows({ rates: true, month: null, customs: true })[1].note).toBe("이번 주 과세환율"));

  it("환율을 못 받으면 더 정확하게 줄 없음 · 지수도 과세환율도 없으면 줄 없음", () => {
    expect(calcRows({ rates: false, month: 10, customs: false }).map((r) => r.id)).toEqual(["import"]);
    expect(calcRows({ rates: false, month: null, customs: false })).toEqual([]);
  });
});

describe("latestIndexMonth — 수입물가지수의 가장 최근 달", () => {
  const fx = [{ period: "2026-09", value: 1400 }, { period: "2026-10", value: 1410 }, { period: "2026-11", value: 1420 }];

  it("환율이 더 최근이어도 지수의 달", () => expect(latestIndexMonth(fx, [{ period: "2026-09", value: 150 }, { period: "2026-10", value: 151 }])).toBe(10));

  it("자료가 없거나 겹치는 달이 없으면 null", () => {
    expect(latestIndexMonth(fx, null)).toBeNull();
    expect(latestIndexMonth(null, [{ period: "2026-10", value: 151 }])).toBeNull();
    expect(latestIndexMonth(fx, [])).toBeNull();
    expect(latestIndexMonth(fx, [{ period: "2025-01", value: 140 }])).toBeNull();
  });
});

describe("hashOpens — 주소로 시트 열기", () => {
  it("같은 # 일 때만", () => {
    expect(hashOpens("#budget", "budget")).toBe(true);
    expect(hashOpens("#customs", "budget")).toBe(false);
    expect(hashOpens("", "budget")).toBe(false);
    expect(hashOpens("#", undefined)).toBe(false);
  });
});
