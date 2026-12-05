// 작업 0481 (#627) — 통화별 여행 물가 페이지 제목 · 설명
import { describe, expect, it } from "vitest";
import { travelCurrencies } from "@/shared/prices/currency-path";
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
