// 작업 0481 (#627) — 통화별 여행 물가 경로 · 만드는 통화 · 옛 주소 새 위치
import { countriesOf } from "@hav/shared/travel";
import { describe, expect, it } from "vitest";
import { currencyPricesPath, legacyCurrencyTarget, travelCurrencies } from "./currency-path";

describe("currencyPricesPath", () => {
  it("나라 경로와 겹치지 않는 /prices/currency/<코드>", () => {
    expect(currencyPricesPath("JPY")).toBe("/prices/currency/JPY");
  });
});

describe("travelCurrencies", () => {
  it("겹치지 않고 코드 순 · 모두 쓰는 나라가 있음", () => {
    const list = travelCurrencies();
    expect(list.length).toBeGreaterThan(0);
    expect(new Set(list).size).toBe(list.length);
    expect([...list].sort()).toEqual(list);
    for (const c of list) expect(countriesOf(c).length, c).toBeGreaterThan(0);
  });
  it("통화 상세가 링크하는 주요 통화가 들어 있음", () => {
    for (const c of ["JPY", "USD", "EUR", "THB"]) expect(travelCurrencies()).toContain(c);
  });
});

describe("legacyCurrencyTarget", () => {
  it("쓰는 나라가 있는 통화는 그 통화 페이지 · 소문자 · 공백도 받음", () => {
    expect(legacyCurrencyTarget("EUR")).toBe("/prices/currency/EUR");
    expect(legacyCurrencyTarget(" jpy ")).toBe("/prices/currency/JPY");
  });
  it("모르는 통화 · 이상한 값은 전체 목록", () => {
    for (const raw of ["ZZZ", "KRW", "", "EURO", "1AB"]) expect(legacyCurrencyTarget(raw), raw).toBe("/prices");
  });
});

