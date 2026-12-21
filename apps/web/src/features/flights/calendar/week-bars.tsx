// 요일별 평균 막대 줄 (작업 0628) — 구역(넓은 화면 오른쪽 칸)과 휴대폰 "요일별 보기" 시트가 함께 씀 · 그리기만
//   구역: testid airfare-week-row · airfare-week-fill 그대로 · 시트: airfare-week-sheet-row (grown = true 라 처음부터 끝 모양)
import { manWon } from "./airfare-view";
import type { CityView } from "./airfare-view";

const rowClass = (min: boolean) => (min ? "af-row min" : "af-row");

type Props = { bars: CityView["weekBars"]; grown: boolean; testId: string };

export function WeekBars({ bars, grown, testId }: Props) {
  return (
    <div className="af-week">
      {bars.map((b) => (
        <div key={b.label} data-testid={testId} className={rowClass(b.min)}>
          <span className="w">{b.label}</span>
          <span className="track">
            <span data-testid={testId === "airfare-week-row" ? "airfare-week-fill" : undefined} className="fill" style={{ transform: `translateX(${grown ? b.percent - 100 : -100}%)` }} />
          </span>
          <span className="v">{b.average === null ? "–" : `${manWon(b.average)}만`}</span>
        </div>
      ))}
    </div>
  );
}
