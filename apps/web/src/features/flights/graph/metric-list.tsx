"use client";

// /flights 모바일(640 미만) 지표 목록 (작업 0516 · #698 · 승인 시안 · 0628 에 한 줄로) — 지표마다 한 줄: 왼쪽 이름 · 작년 대비, 오른쪽 작은 선 · 값 (가장 저렴한 달 숫자판은 "최고 · 최저 보기" 시트로 옮김)
// 360 미만은 이름이 윗줄 전체 폭을 쓰고 작년 대비 · 값이 아랫줄 (넓은 글꼴 270 에서도 이름이 한 줄)
// 작은 선은 꾸밈 그림(화면 읽기는 글만) · 오름 · 내림은 색 + ▲▼ + 글자 · 줄은 꺾이지 않음(폭이 바뀌어도 높이 같음)
import type { IndexPoint } from "../travel-index";
import { INDEX_BASE_NOTE, type SeriesId, UNIT_NOTE } from "./flights-graph-view";
import { type MetricChange, SPARK_BOX } from "./metric-list-view";
import { useMetricList } from "./use-metric-list";

const LINE: Record<SeriesId, string> = { air: "text-cheap", tour: "text-band", fx: "text-fg-2" };
const CHANGE: Record<MetricChange["kind"], string> = { up: "text-expensive", down: "text-cheap", flat: "text-fg", none: "text-fg-2" };

export function FlightsMetricList({ air, tour, fx }: { air: IndexPoint[]; tour: IndexPoint[] | null; fx: IndexPoint[] }) {
  const { rows } = useMetricList(air, tour, fx);
  return (
    <div data-testid="metric-list">
      <p className="text-note">
        {INDEX_BASE_NOTE} · {UNIT_NOTE}
      </p>
      <ul className="mt-2 divide-y divide-line">
        {rows.map((r) => (
          <li key={r.id} data-testid="metric-row" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 py-3">
            <div className="min-w-0 max-[360px]:contents">
              <p className="flex items-center gap-1.5 text-small max-[360px]:col-span-2 whitespace-nowrap text-fg-2">
                <span aria-hidden className={`inline-block w-2.5 shrink-0 border-t-[3px] ${r.id === "fx" ? "border-dashed" : ""} border-current ${LINE[r.id]}`} />
                {r.name}
              </p>
              {r.change && <p className={`mt-0.5 text-small font-semibold whitespace-nowrap ${CHANGE[r.change.kind]}`}>{r.change.text}</p>}
              {r.note && <p className="mt-0.5 text-small whitespace-nowrap text-fg-2 max-[360px]:hidden">{r.note}</p>}
            </div>
            <div className="flex items-center gap-2.5 max-[360px]:col-start-2">
              {/* 선이 없어도 같은 높이 · 360 미만은 선을 숨김 */}
              <svg aria-hidden viewBox={`0 0 ${SPARK_BOX.width} ${SPARK_BOX.height}`} preserveAspectRatio="none" className={`h-7 w-[52px] shrink-0 overflow-visible max-[360px]:hidden ${LINE[r.id]}`}>
                <path d={r.spark} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray={r.id === "fx" ? "4 3" : undefined} vectorEffect="non-scaling-stroke" />
              </svg>
              <p className="text-[1.25rem] leading-tight font-bold tracking-display whitespace-nowrap text-fg tabular-nums">{r.value}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
