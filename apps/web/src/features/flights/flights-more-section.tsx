// 휴대폰 여행 타이밍 "더 보기" 묶음 (작업 0642) — 접은 네 칸을 시트에서 다시 그림 · 줄 목록은 flights-more
import type { AirfareCalendar } from "@hav/shared/airfare";
import type { ReactNode } from "react";
import { MoreRow, MoreSection } from "@/shared/more/more-section";
import { AirfareDaysSheet, AirfareWeekSheet } from "./calendar/airfare-sheets";
import { calendarItems } from "./calendar/airfare-view";
import { type FlightsMoreId, flightsMoreRows } from "./flights-more";
import type { flightsPageView } from "./flights-page-view";
import { FlightsMetricList } from "./graph/metric-list";
import { PeakBody } from "./graph/peak-body";
import type { IndexPoint } from "./travel-index";
import { WindowMonths } from "./window/window-months";
import { windowMonths } from "./window/window-months-view";

export function FlightsMoreSection({ view, fxMonthly, airfare }: { view: ReturnType<typeof flightsPageView>; fxMonthly: IndexPoint[]; airfare: AirfareCalendar | null }) {
  const { air, nowMonth, graphAir, tour, cheaps, strip } = view;
  const rows = flightsMoreRows({ window: windowMonths(air, nowMonth) !== null, airfare: calendarItems(airfare).length > 0 && !!airfare?.fetchedOn, yoy: graphAir !== null });
  if (rows.length === 0) return null;
  const body: Record<FlightsMoreId, () => ReactNode> = {
    window: () => <WindowMonths points={air} nowMonth={nowMonth} inSheet />,
    days: () => <AirfareDaysSheet />,
    week: () => <AirfareWeekSheet />,
    yoy: () =>
      graphAir && (
        <>
          <FlightsMetricList air={graphAir} tour={tour} fx={fxMonthly} />
          <PeakBody cheaps={cheaps} strip={strip} />
        </>
      ),
  };
  return (
    <div className="px-4 sm:px-8">
      <div className="mx-auto max-w-page">
        <MoreSection>
          {rows.map((r) => (
            <MoreRow key={r.id} id={r.id} title={r.title} note={r.note}>
              {body[r.id]()}
            </MoreRow>
          ))}
        </MoreSection>
      </div>
    </div>
  );
}
