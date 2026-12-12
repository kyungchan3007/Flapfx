// 작업 0553 — 12월 동남아 첫 장 설명 문구가 사이트가 무엇인지 말함 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   전: "도시를 누르면 엽서가 바뀝니다." → 후: "도시별 환율 · 물가 · 항공권 비교"
import { describe, expect, it } from "vitest";
import { SEA_COPY } from "./sea-copy";

describe("SEA_COPY.lede", () => {
  it("도시별 환율 · 물가 · 항공권 비교", () => {
    expect(SEA_COPY.lede).toBe("도시별 환율 · 물가 · 항공권 비교");
  });
  it("엽서 안내 문구는 남기지 않음", () => {
    expect(JSON.stringify(SEA_COPY)).not.toMatch(/엽서가 바뀝니다|도시를 누르면/);
  });
});
