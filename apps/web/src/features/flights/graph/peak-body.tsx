// 휴대폰 "작년과 비교" 시트의 최고 · 최저 (작업 0628 → 0642) — 가장 저렴한 달 글자판 → 최고 → 최저 (원/달러는 목록에 있어 넣지 않음)
//   글자판 자료는 metricCheap(cheaps) · 최고 최저는 strip · 한쪽이 없으면 그 부분만 빼고 둘 다 없으면 아무것도 없음 (숫자를 지어내지 않음)
import { indexText } from "../flights-view";
import { MiniBoard } from "../mini-board";
import { STRIP_DOT, StripStat } from "../strip-stat";
import { type MetricCheap, metricCheap } from "./metric-list-view";

type Peak = { period: string; value: number };

export function PeakBody({ cheaps, strip }: { cheaps: MetricCheap | null; strip: { max: Peak; min: Peak } | null }) {
  const cheap = metricCheap(cheaps);
  if (!cheap && !strip) return null;
  const stripGap = cheap ? "mt-6" : "";
  return (
    <div className="border-t border-line pt-4">
      {cheap && (
        <div>
          <p className="text-note">{cheap.label}</p>
          <div className="mt-2 flex flex-col items-start gap-1.5">
            <div data-testid="metric-cheap-board">
              <MiniBoard text={cheap.value} label={`가장 저렴한 달 ${cheap.value}`} />
            </div>
            <p className="text-small whitespace-nowrap text-fg-2">{cheap.note}</p>
          </div>
        </div>
      )}
      {strip && (
        <div className={stripGap}>
          <div data-testid="peak-max" className="py-4">
            <StripStat dot={STRIP_DOT.max} title={`${strip.max.period} 최고`} sub={indexText(strip.max.value)} />
          </div>
          <div data-testid="peak-min" className="border-t border-line py-4">
            <StripStat dot={STRIP_DOT.min} title={`${strip.min.period} 최저`} sub={indexText(strip.min.value)} />
          </div>
        </div>
      )}
    </div>
  );
}
