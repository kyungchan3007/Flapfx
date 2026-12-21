// 환율 흐름 휴대폰(640 미만) 모양 (작업 0517 · 승인 시안) — 카드 폭 전체 선 + 아래 글: 지금 · 처음 대비 · 최고 · 평균 · 최저
// 선 · 점은 꾸밈 그림(화면 읽기는 글만) · 줄 수가 늘 같아 기간 · 폭이 바뀌어도 높이 같음 · 계산은 period-mobile-view.ts
import { PLOT_BOX, type PeriodMobileView } from "./period-mobile-view";

const DOT = { max: "bg-pin-expensive", min: "bg-pin-ink", now: "bg-pin-cheap" } as const;
const CHANGE = { up: "text-expensive", down: "text-cheap", flat: "text-fg" } as const;
const KEY = { max: "size-2 rounded-full bg-pin-expensive", avg: "w-3 border-t-2 border-dashed border-fg", min: "size-2 rounded-full bg-pin-ink" } as const;

export function PeriodMobile({ view, gradientId, className = "" }: { view: PeriodMobileView; gradientId: string; className?: string }) {
  return (
    <div data-testid="period-mobile" className={`rounded-[1.125rem] bg-card px-3.5 pt-3.5 pb-4 ring-1 ring-line/60 ring-inset ${className}`}>
      <p data-testid="period-mobile-caption" className="text-small whitespace-nowrap text-fg-2">
        {view.caption}
      </p>
      <div aria-hidden data-testid="period-mobile-plot" className="relative mt-2 h-[150px] text-pin-cheap">
        <svg viewBox={`0 0 ${PLOT_BOX.width} ${PLOT_BOX.height}`} preserveAspectRatio="none" className="block size-full overflow-visible">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity={0.22} />
              <stop offset="1" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={view.area} fill={`url(#${gradientId})`} />
          <line x1={0} x2={PLOT_BOX.width} y1={view.avgY} y2={view.avgY} className="stroke-fg" strokeWidth={1.5} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
          <path d={view.path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* 점은 그림 밖에 올림 — 늘어난 그림 안에서는 찌그러짐 */}
        {(["max", "min", "now"] as const).map((kind) => {
          const dot = view.dots[kind];
          return dot && <span key={kind} data-testid="period-mobile-dot" data-kind={kind} className={`absolute size-2.5 -translate-1/2 rounded-full border-2 border-card ${DOT[kind]}`} style={{ left: `${dot.x}%`, top: `${dot.y}%` }} />;
        })}
      </div>
      <p data-testid="period-mobile-axis" className="mt-1 flex justify-between gap-2 border-t border-line pt-1 text-small whitespace-nowrap text-fg-2 tabular-nums">
        <span>{view.from}</span>
        <span>{view.to}</span>
      </p>
      <p data-testid="period-mobile-now" className="mt-3.5 flex items-baseline justify-between gap-2 whitespace-nowrap">
        <span className="text-note">지금 · {view.now.date}</span>
        <strong className="text-[1.5rem] leading-tight font-bold tracking-display text-fg tabular-nums">{view.now.value}</strong>
      </p>
      {/* 변화 글이 없어도 같은 높이 */}
      <p data-testid="period-mobile-change" className={`mt-0.5 min-h-[1lh] text-right text-small font-bold whitespace-nowrap ${view.change ? CHANGE[view.change.kind] : ""}`}>
        {view.change?.text}
      </p>
      {/* 최고 · 평균 · 최저는 한 줄 세 칸 (작업 0629) — 이름 위 · 값 아래 */}
      <dl data-testid="period-mobile-stats" className="mt-3 grid grid-cols-[repeat(3,auto)] justify-between gap-x-2 max-[299px]:gap-x-1 border-t border-line pt-2.5">
        {view.stats.map((s) => (
          <div key={s.id} data-testid="period-mobile-stat" data-kind={s.id} className="whitespace-nowrap">
            <dt className="flex items-center gap-1 text-note max-[299px]:text-[0.75rem]">
              <span aria-hidden className={`inline-block shrink-0 ${KEY[s.id]}`} />
              {s.name}
            </dt>
            <dd className="text-base font-bold text-fg tabular-nums max-[299px]:text-[0.875rem]">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
