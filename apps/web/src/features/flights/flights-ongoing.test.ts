// 작업 0594 (A5) — /flights 띠: 원/달러 월평균이 이번 달이면 "진행 중" · 지난 달이면 지금 글 그대로
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FlightsPage } from "./flights-page";

const points = [{ period: "2026-09", value: 110 }, { period: "2026-10", value: 120 }];
const travel = [{ key: "air-fare", name: "국제항공료", points }];
const text = (now: string) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(now));
  return renderToStaticMarkup(createElement(FlightsPage, { travel, fxMonthly: [{ period: "2026-12", value: 1324 }] })).replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, "");
};
afterEach(() => vi.useRealTimers());

describe("여행 타이밍 띠 — 진행 중인 달", () => {
  it("이번 달이면 '진행 중'", () => {
    expect(text("2026-12-16T03:00:00Z")).toContain("2026-12 월평균 · 진행 중 · 한국수출입은행");
  });
  it("지난 달이면 표시 없음", () => {
    const t = text("2027-01-05T03:00:00Z");
    expect(t).toContain("2026-12 월평균 · 한국수출입은행");
    expect(t).not.toContain("진행 중");
  });
});
