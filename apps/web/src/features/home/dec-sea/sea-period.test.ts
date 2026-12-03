// 작업 0436 — 12월 동남아 hero 보이는 기간 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   2026-12-31 23:59 KST 까지 · 끝 시각 정각부터 기본 한 장 · 첫 그림 전 인라인 스크립트가 같은 판정
import { describe, expect, it } from "vitest";
import { SEA_END, heroOf, heroScript, isSeaPeriod } from "./sea-period";

const at = (iso: string) => Date.parse(iso);
const run = (now: number): string | null => {
  let value: string | null = null;
  const doc = { documentElement: { setAttribute: (k: string, v: string) => void (k === "data-hero" && (value = v)) } };
  new Function("document", "Date", heroScript())(doc, { now: () => now });
  return value;
};

describe("기간", () => {
  it("끝 시각 상수 — 한국 시각 2026-12-31 23:59", () => {
    expect(SEA_END).toBe("2026-12-31T23:59:00+09:00");
  });
  it.each([
    ["2026-12-03T14:00:00+09:00", "sea"],
    ["2026-12-31T23:58:59+09:00", "sea"],
    ["2026-12-31T23:59:00+09:00", "default"],
    ["2027-01-05T00:00:00+09:00", "default"],
  ])("%s → %s (함수 · 인라인 스크립트 같은 판정)", (now, want) => {
    expect(heroOf(at(now))).toBe(want);
    expect(heroOf(new Date(now))).toBe(want);
    expect(isSeaPeriod(at(now))).toBe(want === "sea");
    expect(run(at(now))).toBe(want);
  });
});
