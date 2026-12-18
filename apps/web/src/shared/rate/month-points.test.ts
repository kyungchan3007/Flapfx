// 작업 0616 — 월 단위 응답을 그래프 점으로 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fxBuckets, fxMonthlyAverage } from "@hav/shared/currency";
import { describe, expect, it } from "vitest";
import { monthPoints } from "./month-points";

describe("monthPoints", () => {
  it("period 와 avg 만 옮김 · 반올림 · 정렬 없음", () => {
    const points = [
      { period: "2026-10", avg: 1401.2345678901234, high: 1420, low: 1380, days: 21 },
      { period: "2026-09", avg: 9.700000000000001, high: 10, low: 9.4, days: 20 },
    ];
    expect(monthPoints(points)).toStrictEqual([
      { period: "2026-10", value: 1401.2345678901234 },
      { period: "2026-09", value: 9.700000000000001 },
    ]);
  });
  it("빈 배열은 빈 배열", () => {
    expect(monthPoints([])).toEqual([]);
  });
  it("같은 하루 기록이면 옛 계산(fxMonthlyAverage)과 새 경로(fxBuckets → monthPoints)가 같음", () => {
    const rows = Array.from({ length: 433 }, (_, i) => ({
      date: new Date(Date.UTC(2025, 9, 10) + i * 86_400_000).toISOString().slice(0, 10),
      baseRate: 1300 + ((i * 37.7) % 211) / 3,
      unit: i % 5 === 0 ? 100 : 1,
    }));
    expect(monthPoints(fxBuckets(rows, "month"))).toStrictEqual(fxMonthlyAverage(rows));
  });
});

describe("두 화면의 달러 기록 요청", () => {
  it.each(["flights", "calc"])("/%s 는 월 단위로 받음 · 하루 단위 1000일 요청 없음", (route) => {
    const page = readFileSync(resolve(__dirname, `../../app/${route}/page.tsx`), "utf8");
    expect(page).toMatch(/historyBuckets\(\s*"USD",\s*1000,\s*"month"/);
    expect(page).not.toMatch(/\bhistory\(\s*"USD"/);
  });
});
