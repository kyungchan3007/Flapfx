// 작업 0481 (#627) — 옛 /prices?currency= 주소를 통화별 정적 페이지로 301
import { describe, expect, it } from "vitest";
import { pricesRoute } from "./prices-route";

const at = (u: string) => pricesRoute(new URL(u));

describe("pricesRoute", () => {
  it("쓰는 나라가 있는 통화 → /prices/currency/<코드> (대문자) · 301", () => {
    expect(at("https://flapfx.com/prices?currency=EUR")).toEqual({ kind: "redirect", location: "https://flapfx.com/prices/currency/EUR", status: 301 });
    expect(at("https://flapfx.com/prices?currency=jpy")).toEqual({ kind: "redirect", location: "https://flapfx.com/prices/currency/JPY", status: 301 });
  });
  it("미리보기 host 도 같은 host 안에서 넘김", () => {
    expect(at("https://develop-agents-auto-web.developfff.workers.dev/prices?currency=USD")).toMatchObject({ location: "https://develop-agents-auto-web.developfff.workers.dev/prices/currency/USD" });
  });
  it("모르는 통화 · 빈 값 · 이상한 값 → /prices", () => {
    for (const q of ["ZZZ", "", "KRW", "EURO"]) expect(at(`https://flapfx.com/prices?currency=${q}`), q).toMatchObject({ kind: "redirect", location: "https://flapfx.com/prices" });
  });
  it("다른 쿼리는 그대로 붙임", () => {
    expect(at("https://flapfx.com/prices?currency=THB&country=THA")).toMatchObject({ location: "https://flapfx.com/prices/currency/THB?country=THA" });
  });
  it("currency 가 없거나 /prices 가 아닌 경로는 손대지 않음", () => {
    for (const u of ["https://flapfx.com/prices", "https://flapfx.com/prices?country=THA", "https://flapfx.com/prices/JPN?currency=EUR", "https://flapfx.com/calc?currency=JPY", "https://flapfx.com/prices/currency/EUR"]) expect(at(u), u).toEqual({ kind: "pass" });
  });
});
