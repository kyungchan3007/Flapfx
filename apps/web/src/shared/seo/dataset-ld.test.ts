// 작업 0560 — 통화 상세 Dataset description 은 구글 기준 50 ~ 5000자 · 받은 값과 사실만
import { describe, expect, it } from "vitest";
import { SOURCE_NAME, currencyName } from "@hav/shared/currency";
import { rateDatasetLd } from "./seo";

const SOURCES = ["koreaexim", "ecos", "frankfurter"] as const;
const CODES = ["USD", "JPY", "EUR", "CNY", "THB", "VND", "PHP", "TWD"];

describe("rateDatasetLd description", () => {
  it("모든 통화 · 출처에서 50자 이상 5000자 이하", () => {
    for (const source of SOURCES)
      for (const code of CODES) {
        const { description } = rateDatasetLd(code, { date: "2026-12-09", baseRate: 1400, unit: 1, source });
        expect(description.length, `${code} ${source}: ${description}`).toBeGreaterThanOrEqual(50);
        expect(description.length).toBeLessThanOrEqual(5000);
      }
  });
  it("통화 이름 · 기준일 · 매매기준율 · 출처 · 최근 90일 비교를 담음 · 빈 값 글자 없음", () => {
    for (const source of SOURCES) {
      const { description } = rateDatasetLd("JPY", { date: "2026-12-09", baseRate: 910.5, unit: 100, source });
      for (const part of [currencyName("JPY"), "JPY", "2026-12-09", "매매기준율", SOURCE_NAME[source], "90일"]) expect(description).toContain(part);
      expect(description).not.toMatch(/undefined|null|NaN/);
    }
  });
});

// 이용 조건을 공식 문서에서 확인한 출처만 license (ECOS 환율은 비상업 조건 · frankfurter 는 확인 안 함)
describe("rateDatasetLd license", () => {
  const ld = (source: (typeof SOURCES)[number]) => rateDatasetLd("USD", { date: "2026-12-09", baseRate: 1400, unit: 1, source });
  it("한국수출입은행 환율에만 공공데이터포털 이용 조건 주소 · 다른 출처에는 없음", () => {
    expect(ld("koreaexim")).toHaveProperty("license", expect.stringMatching(/^https:\/\/www\.data\.go\.kr\//));
    expect(ld("ecos")).not.toHaveProperty("license");
    expect(ld("frankfurter")).not.toHaveProperty("license");
  });
});
