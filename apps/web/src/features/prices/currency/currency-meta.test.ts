// 작업 0481 (#627) — 통화별 여행 물가 페이지 제목 · 설명
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { currencyPricesPath, travelCurrencies } from "@/shared/prices/currency-path";
import { sitemapEntries } from "@/shared/seo/sitemap-entries";
import { currencyPricesMeta } from "./currency-meta";

describe("currencyPricesMeta", () => {
  it("제목에 통화 이름 · 코드 · 설명 조사가 이름 받침에 맞음", () => {
    for (const c of travelCurrencies()) {
      const m = currencyPricesMeta(c);
      expect(m.title, c).toContain(`(${c}) 쓰는 나라 물가`);
      expect(m.description, c).toMatch(/[을를] 쓰는 여행지의 물가/);
      expect(m.crumb.endsWith(" 쓰는 나라"), c).toBe(true);
    }
  });
});

// e2e prices-currency-path "사이트맵의 통화별 주소가 모두 열림" 에서 옮김 (작업 0510)
describe("사이트맵의 통화별 주소는 만들어지는 페이지와 같음", () => {
  it("통화마다 사이트맵 한 줄 · 사이트맵과 정적 페이지가 같은 목록(travelCurrencies)을 씀 · 목록 밖은 404", () => {
    const codes = travelCurrencies();
    expect(codes.length).toBeGreaterThan(0);
    const urls = sitemapEntries("https://x", [], [], {}, [], codes).map((e) => e.url);
    expect(urls).toEqual(codes.map((c) => `https://x${currencyPricesPath(c)}`));
    const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
    expect(read("../../../app/sitemap.ts")).toContain("countries, travelCurrencies())");
    const page = read("../../../app/prices/currency/[code]/page.tsx");
    expect(page).toContain("return travelCurrencies().map((code) => ({ code }));");
    expect(page).toContain("export const dynamicParams = false;");
    expect(page).toContain("currencyPricesMeta(code)");
  });
});
