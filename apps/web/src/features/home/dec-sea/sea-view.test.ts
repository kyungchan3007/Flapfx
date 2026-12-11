// 작업 0436 — 동남아 여섯 도시 · 엽서/안내판 값 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   값은 빌드 때 받은 환율 · 90일 신호 · 세계은행 물가 수준에서만 · 받지 않는 통화(VND · PHP)는 null (지어내지 않음)
import type { PriceLevels } from "@hav/shared/prices";
import { describe, expect, it } from "vitest";
import { SEA_CHIPS, SEA_PLACES } from "./sea-places";
import { seaRows } from "./sea-view";

const rates = [
  { currency: "THB", unit: 1, baseRate: 40 },
  { currency: "IDR", unit: 100, baseRate: 8 },
  { currency: "MYR", unit: 1, baseRate: 320 },
  { currency: "SGD", unit: 1, baseRate: 1000 },
  // 우연히 목록에 있어도 주지 않는 통화는 쓰지 않음
  { currency: "VND", unit: 100, baseRate: 5 },
  { currency: "PHP", unit: 1, baseRate: 24 },
];
const signals = [
  { currency: "THB", percentile: 0.1 },
  { currency: "IDR", percentile: 0.5 },
  { currency: "MYR", percentile: 0.9 },
  { currency: "VND", percentile: 0.1 },
  { currency: "PHP", percentile: 0.9 },
];
const levels = {
  rows: [
    { country: "THA", year: 2023, relative: 0.9 },
    { country: "THA", year: 2024, relative: 0.52 },
    { country: "VNM", year: 2024, relative: 0.46 },
    { country: "IDN", year: 2024, relative: 0.5 },
    { country: "SGP", year: 2024, relative: 1.27 },
  ],
} as unknown as PriceLevels;
const rows = () => seaRows(rates as never, signals as never, levels, 90);
const row = (code: string) => rows().find((r) => r.code === code)!;

describe("도시 · 칩", () => {
  it("안내판 여섯 도시 순서 · 나라 · 통화", () => {
    expect(SEA_PLACES.map((p) => [p.code, p.city, p.country])).toEqual([
      ["BKK", "방콕", "THA"],
      ["DAD", "다낭", "VNM"],
      ["DPS", "발리", "IDN"],
      ["CXR", "나트랑", "VNM"],
      ["CEB", "세부", "PHL"],
      ["SIN", "싱가포르", "SGP"],
    ]);
  });
  it("칩 네 개", () => {
    expect([...SEA_CHIPS]).toEqual(["방콕", "다낭", "세부", "발리"]);
  });
});

describe("값", () => {
  it("여섯 줄 · 도시 순서 그대로", () => {
    expect(rows().map((r) => r.code)).toEqual(["BKK", "DAD", "DPS", "CXR", "CEB", "SIN"]);
  });
  it("1만원이면 — 받은 환율에서 계산", () => {
    expect(row("BKK").tenKValue).toBe("250");
    expect(row("BKK").tenKUnit).toBe("바트");
    expect(row("CXR").tenKValue).toBe("200,000"); // 나트랑은 다낭과 같은 동 (작업 0547)
    expect(row("DPS").tenKValue).not.toBeNull(); // 100 루피아 단위 고시
  });
  it("다낭(VND)은 이제 한국은행 ECOS 로 받는 통화 — 목록의 환율 · 신호를 씀 (작업 0526)", () => {
    expect(row("DAD").tenKValue).toBe("200,000");
    expect(row("DAD").tenKUnit).toBe("동");
    expect(row("DAD").band).not.toBeNull();
  });
  it("세부(필리핀 PHP)도 이제 한국은행 ECOS 통화 — 환율 · 신호를 씀 (작업 0526: 여행 통화 PHL → PHP)", () => {
    expect(row("CEB").tenKValue).toBe("417");
    expect(row("CEB").tenKUnit).toBe("페소");
    expect(row("CEB").band).not.toBeNull();
    expect(row("DAD").price).toBe(46);
  });
  it("물가(한국 100) — 가장 최근 해 · 없으면 null", () => {
    expect(row("BKK").price).toBe(52);
    expect(row("SIN").price).toBe(127);
    expect(row("CEB").price).toBeNull();
    expect(row("CXR").price).toBe(46);
  });
  it("90일 신호 — 낮은 편 · 보통 · 높은 편 · 없으면 null", () => {
    expect(row("BKK").band).toBe("낮은 편");
    expect(row("DPS").band).toBe("보통");
    expect(row("CXR").band).toBe(row("DAD").band);
    expect(row("CEB").band).toBe("높은 편");
    expect(row("SIN").band).toBeNull();
  });
  it("아무것도 못 받으면 값은 모두 null — 지어내지 않음", () => {
    for (const r of seaRows([], [], null, 90)) {
      expect([r.tenKValue, r.price, r.band], r.code).toEqual([null, null, null]);
    }
  });
});
