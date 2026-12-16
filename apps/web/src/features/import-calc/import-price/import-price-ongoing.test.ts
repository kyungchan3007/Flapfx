// 작업 0594 (A5) — /calc 숫자 카드: 진행 중인 달의 원/달러는 "진행 중" · 전달보다도 · 지난 달은 표시 없음 · 수입물가(발표값)는 표시 없음
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImportPriceSection } from "./import-price-section";

const fxRows = ["2026-10-15", "2026-11-16", "2026-12-15"].map((date, i) => ({ date, baseRate: 1300 + i * 10, unit: 1 }));
const price = ["2026-10", "2026-11"].map((period, i) => ({ period, value: 130 + i }));
const text = (now: string, rows = fxRows) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(now));
  return renderToStaticMarkup(createElement(ImportPriceSection, { fxRows: rows, price })).replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, "");
};
afterEach(() => vi.useRealTimers());

describe("수입물가 영역 — 진행 중인 달", () => {
  it("이번 달 값이면 카드 이름과 전달보다에 '진행 중'", () => {
    const t = text("2026-12-16T03:00:00Z");
    expect(t).toContain("원/달러 (12월 · 진행 중)");
    expect(t).toMatch(/전달보다 \+10원 · 진행 중/);
    expect(t).toContain("수입물가 (11월)");
    // 작업 0597: 휴대폰 값 목록의 원/달러 줄에도 같은 판정
    expect(t).toContain("원/달러 · 26.12 · 진행 중");
    expect(t.match(/진행 중/g)).toHaveLength(3);
  });
  it("지난 달 값이면 표시 없음", () => {
    const t = text("2027-01-05T03:00:00Z");
    expect(t).toContain("원/달러 (12월)");
    expect(t).not.toContain("진행 중");
  });
  it("한국 날짜 기준 — UTC 11-30 16시는 이미 12월", () => {
    expect(text("2026-11-30T16:00:00Z")).toContain("원/달러 (12월 · 진행 중)");
  });
});
