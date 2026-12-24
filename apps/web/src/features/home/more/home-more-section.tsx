// 휴대폰 홈 "더 보기" 묶음 (작업 0642) — 접은 12달 구역을 시트에서 다시 그림
import type { AirfareCalendar } from "@hav/shared/airfare";
import { MoreRow, MoreSection } from "@/shared/more/more-section";
import type { TravelTiming } from "../timing/travel-timing";
import { YearBars } from "../timing/year-bars";
import { yearView } from "../timing/year-bars-view";
import { homeMoreRows } from "./home-more";

export function HomeMoreSection({ timing, calendar }: { timing: TravelTiming; calendar: AirfareCalendar | null }) {
  const cityCount = timing.kind === "ready" ? (yearView(timing, calendar).rank?.cityCount ?? null) : null;
  const rows = homeMoreRows(timing.kind === "ready", cityCount);
  if (rows.length === 0) return null;
  return (
    <div className="bg-surface px-4 text-fg sm:px-8">
      <div className="mx-auto max-w-page">
        <MoreSection>
          {rows.map((r) => (
            <MoreRow key={r.id} id={r.id} title={r.title} note={r.note}>
              <YearBars timing={timing} calendar={calendar} inSheet />
            </MoreRow>
          ))}
        </MoreSection>
      </div>
    </div>
  );
}
