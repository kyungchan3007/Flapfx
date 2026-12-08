"use client";

// /flights 좁은 화면(360 미만) 지표 목록 (작업 0516 · #698 · 승인 시안) — 지표마다 이름 · 큰 값 · 작은 선 · 작년 대비 글, 아래 가장 저렴한 달 숫자판
// 작은 선은 꾸밈 그림(화면 읽기는 글만) · 오름 · 내림은 색 + ▲▼ + 글자 · 줄은 꺾이지 않음(폭이 바뀌어도 높이 같음)
import type { IndexPoint } from "../travel-index";
import { MiniBoard } from "../mini-board";
import { INDEX_BASE_NOTE, type SeriesId, UNIT_NOTE } from "./flights-graph-view";
import { type MetricChange, type MetricCheap, SPARK_BOX } from "./metric-list-view";
import { useMetricList } from "./use-metric-list";

const LINE: Record<SeriesId, string> = { air: "text-cheap", tour: "text-band", fx: "text-fg-2" };
const CHANGE: Record<MetricChange["kind"], string> = { up: "text-expensive", down: "text-cheap", flat: "text-fg", none: "text-fg-2" };

export function FlightsMetricList({ air, tour, fx, cheaps }: { air: IndexPoint[]; tour: IndexPoint[] | null; fx: IndexPoint[]; cheaps: MetricCheap | null }) {
  const { rows, cheap } = useMetricList(air, tour, fx, cheaps);
  return (
    <div data-testid="metric-list">
      <p className="text-small text-fg-2">
        {INDEX_BASE_NOTE} · {UNIT_NOTE}
      </p>
      <ul className="mt-2 divide-y divide-line">
        {rows.map((r) => (
          <li key={r.id} data-testid="metric-row" className="py-3">
            <p className="flex items-center gap-1.5 text-small whitespace-nowrap text-fg-2">
              <span aria-hidden className={`inline-block w-2.5 shrink-0 border-t-[3px] ${r.id === "fx" ? "border-dashed" : ""} border-current ${LINE[r.id]}`} />
              {r.name}
            </p>
            <div className="flex items-center justify-between gap-2.5">
              <p className="min-w-0 text-[1.5rem] leading-tight font-bold tracking-display whitespace-nowrap text-fg tabular-nums">{r.value}</p>
              {/* 선이 없어도 같은 높이 */}
              <svg aria-hidden viewBox={`0 0 ${SPARK_BOX.width} ${SPARK_BOX.height}`} preserveAspectRatio="none" className={`h-9 w-[84px] shrink-0 overflow-visible ${LINE[r.id]}`}>
                <path d={r.spark} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray={r.id === "fx" ? "4 3" : undefined} vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            {r.change && <p className={`mt-0.5 text-small font-semibold whitespace-nowrap ${CHANGE[r.change.kind]}`}>{r.change.text}</p>}
            {r.note && <p className="mt-0.5 text-small whitespace-nowrap text-fg-2">{r.note}</p>}
          </li>
        ))}
      </ul>
      {cheap && (
        <div className="border-t border-dashed border-line pt-4">
          <p className="text-small whitespace-nowrap text-fg-2">{cheap.label}</p>
          {/* 한 줄이면 270 넓은 글꼴에서 넘침 → 늘 두 줄(flex-wrap 은 폭마다 높이가 달라짐) */}
          <div className="mt-2 flex flex-col items-start gap-1.5">
            <div data-testid="metric-cheap-board">
              <MiniBoard text={cheap.value} label={`가장 저렴한 달 ${cheap.value}`} />
            </div>
            <p className="text-small whitespace-nowrap text-fg-2">{cheap.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
