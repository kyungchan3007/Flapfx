"use client";

// 고른 도시 · 고른 날을 본문 달력과 더 보기 시트가 함께 쓰게 감쌈 (작업 0642) — 자료가 없으면 감싸기만 함
import type { AirfareCalendar } from "@hav/shared/airfare";
import type { ReactNode } from "react";
import { calendarItems } from "./airfare-view";
import type { AirfareItem } from "./use-airfare-calendar";
import { AirfareSelectionContext, useAirfareSelectionState } from "./use-airfare-selection";

function Shared({ items, children }: { items: AirfareItem[]; children: ReactNode }) {
  const selection = useAirfareSelectionState(items);
  return <AirfareSelectionContext.Provider value={selection}>{children}</AirfareSelectionContext.Provider>;
}

export function AirfareProvider({ calendar, children }: { calendar: AirfareCalendar | null; children: ReactNode }) {
  const items: AirfareItem[] = calendarItems(calendar);
  return items.length === 0 ? <>{children}</> : <Shared items={items}>{children}</Shared>;
}
