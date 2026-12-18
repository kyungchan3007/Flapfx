"use client";

// 환율 흐름 기간 상태 (작업 0087) — 빌드 때 받은 1년치를 화면에서 자르기만 함 · 계산은 periods.ts
import { useId, useState } from "react";
import { periodChartView } from "./period-chart-view";
import { periodMobileView } from "./period-mobile-view";
import { PERIODS, type PeriodId, changeOf, changeText, sliceDays } from "./periods";

type Rates = { date: string; baseRate: number }[];
type Period = (typeof PERIODS)[number];

function computeView(rates: Rates, period: Period, unit: number, unitText: string) {
  const shown = sliceDays(rates, period.days);
  return { shown, change: changeOf(shown), mobile: periodMobileView(shown, period.label, unit, unitText), chart: periodChartView(shown, period.label, unit) };
}

/** 자료(배열)마다 기간별 계산을 기억 — 자료가 바뀌면 새로 · 돌아온 기간은 points 배열도 같아 선 그리기 기억까지 함께 쓰임 (작업 0617) */
const viewsByRates = new WeakMap<Rates, Map<string, ReturnType<typeof computeView>>>();

function periodView(rates: Rates, period: Period, unit: number, unitText: string) {
  const views = viewsByRates.get(rates) ?? new Map<string, ReturnType<typeof computeView>>();
  viewsByRates.set(rates, views);
  const key = `${period.id}|${unit}|${unitText}`;
  const view = views.get(key) ?? computeView(rates, period, unit, unitText);
  views.set(key, view);
  return view;
}

export function usePeriodChart(rates: { date: string; baseRate: number }[], unit: number, unitText: string) {
  const [id, setPeriodId] = useState<PeriodId>("1y");
  /** 칩으로 기간을 바꾼 적이 있음 — 처음 움직임을 끊고 바로 최종 모양 (작업 0617) */
  const [still, setStill] = useState(false);
  /** 지금 기간을 다시 누르면 아무것도 하지 않음 (작업 0589) */
  const setId = (next: PeriodId) => {
    if (next === id) return;
    setPeriodId(next);
    setStill(true);
  };
  const gradientId = useId();
  const period = PERIODS.find((p) => p.id === id) ?? PERIODS[3];
  const { shown, change, mobile, chart } = periodView(rates, period, unit, unitText);
  return { id, setId, period, shown, mobile, chart, still, gradientId, change, changeLabel: change ? changeText(change.pct) : null };
}
