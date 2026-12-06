// 작업 0496 — 창밖 12달 달 고르기 막대: 넓은 화면 세로 높이 · 휴대폰 가로 폭 · 막대 이름 "N월 지수 값" · 설명 한 줄 (prd "항공 창밖 계절")
//   window-months-view.ts 의 순수 함수 — barHeightPx(text, vmin, vmax) · barWidthPct(text, vmin, vmax) · monthLabel(month, text) · windowNote(range)
import { describe, expect, it } from "vitest";
import { hbarWidth } from "@hav/ui/lib/chart/month-bars-layout";
import { barHeightPx, barWidthPct, monthLabel, windowNote } from "./window-months-view";

describe("barHeightPx — 넓은 화면 세로 막대 높이(px)", () => {
  it("가장 낮은 달 14 · 가장 높은 달 60 · 가운데는 비례", () => {
    expect(barHeightPx("100.0", 100, 140)).toBe(14);
    expect(barHeightPx("140.0", 100, 140)).toBe(60);
    expect(barHeightPx("120.0", 100, 140)).toBe(37);
  });
  it("모든 달이 같으면 30 (나눗셈으로 NaN 이 되지 않음)", () => {
    expect(barHeightPx("110.0", 110, 110)).toBe(30);
  });
});

describe("barWidthPct — 휴대폰 가로 막대 폭(%) · 홈 12달 가로 막대와 같은 계산", () => {
  it("가장 낮은 달 20 · 가장 높은 달 100", () => {
    expect(barWidthPct("100.0", 100, 140)).toBe(20);
    expect(barWidthPct("140.0", 100, 140)).toBe(100);
    expect(barWidthPct("120.0", 100, 140)).toBe(60);
  });
  it("모든 달이 같으면 60", () => {
    expect(barWidthPct("110.0", 110, 110)).toBe(60);
  });
  it("홈 가로 막대 계산(hbarWidth)과 같은 값", () => {
    for (const v of [100, 107.3, 123.4, 140]) expect(barWidthPct(String(v), 100, 140)).toBe(hbarWidth(v, 100, 140));
  });
});

describe("monthLabel — 막대마다 \"N월 지수 값\" 이름", () => {
  it("달 · 값 그대로", () => {
    expect(monthLabel(10, "119.2")).toBe("10월 지수 119.2");
    expect(monthLabel(1, "98.0")).toBe("1월 지수 98.0");
  });
});

describe("windowNote — 설명 한 줄", () => {
  it("실제 요금이 아닌 지수 · 받은 기간 · 같은 달 평균", () => {
    expect(windowNote("2024-12 ~ 2026-10")).toBe("실제 요금이 아닌 지수 · 2024-12 ~ 2026-10 같은 달 평균");
  });
  it("기간을 모르면 기간 없이(지어내지 않음)", () => {
    expect(windowNote(null)).toBe("실제 요금이 아닌 지수 · 같은 달 평균");
  });
});
