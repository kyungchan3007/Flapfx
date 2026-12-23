"use client";

// 휴대폰 더 보기 시트의 달력 두 칸 (작업 0642) — 고른 도시 · 날은 본문과 같음 (airfare-provider)
import { AirfareDays } from "./airfare-days";
import { AirfareFacts } from "./airfare-facts";
import { type AirfareItem, useAirfareCalendar } from "./use-airfare-calendar";
import { useSharedAirfare } from "./use-airfare-selection";
import { WeekBars } from "./week-bars";
import "./airfare-calendar.css";

function Days({ items }: { items: AirfareItem[] }) {
  const state = useAirfareCalendar(items);
  const { rootRef } = state;
  return (
    <div ref={rootRef} className="af-wsheet af-dsheet">
      <AirfareDays calendar={state} />
    </div>
  );
}

export function AirfareDaysSheet() {
  const shared = useSharedAirfare();
  return shared && <Days items={shared.items} />;
}

export function AirfareWeekSheet() {
  const shared = useSharedAirfare();
  if (!shared) return null;
  const { view } = shared.items.find((i) => i.city.airport === shared.airport) ?? shared.items[0];
  return (
    <div className="af-wsheet">
      <AirfareFacts facts={view.facts} />
      <WeekBars bars={view.weekBars} grown testId="airfare-week-sheet-row" />
    </div>
  );
}
