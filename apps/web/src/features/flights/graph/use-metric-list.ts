"use client";

// /flights 좁은 화면 지표 목록 값 (작업 0516) — 계산은 metric-list-view
import { useMemo } from "react";
import type { IndexPoint } from "../travel-index";
import { type MetricCheap, metricCheap, metricRows } from "./metric-list-view";

export function useMetricList(air: IndexPoint[], tour: IndexPoint[] | null, fx: IndexPoint[], cheaps: MetricCheap | null) {
  const rows = useMemo(() => metricRows(air, tour, fx), [air, tour, fx]);
  return { rows, cheap: metricCheap(cheaps) };
}
