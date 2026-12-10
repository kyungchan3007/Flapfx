// 막대 그래프 — 0 기준선 · 음수는 아래(빨강) · 끝 값 · 발표 전 (작업 0536)
import type { BarPlot } from "./fx-drivers-view";

export function FxBarChart({ plot, months, selected }: { plot: BarPlot; months: string[]; selected: number | null }) {
  const hidden = selected === null ? undefined : ("hidden" as const);
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {plot.ticks.map((t) => (
          <line key={t.text} x1="0" x2="100" y1={t.y} y2={t.y} className="fxd-grid" />
        ))}
        <line x1="0" x2="100" y1={plot.zero} y2={plot.zero} className="fxd-zero" />
      </svg>
      <div className="fxd-bars" aria-hidden="true" data-picked={selected !== null || undefined}>
        {plot.bars.map((bar, i) => (
          <span key={months[i]} className="fxd-slot">
            {bar && <span data-testid="fx-bar" className="fxd-bar" data-negative={bar.negative || undefined} data-on={i === selected || undefined} style={{ top: `${bar.top}%`, height: `${bar.height}%` }} />}
          </span>
        ))}
      </div>
      {plot.ticks.map((t) => (
        <span key={t.text} aria-hidden="true" className="fxd-tick" style={{ top: `${t.y}%` }}>
          {t.text}
        </span>
      ))}
      {plot.cap && (
        <span data-testid="fx-end" aria-hidden="true" className="fxd-cap" data-negative={plot.cap.negative || undefined} style={{ left: `${plot.cap.x}%`, top: `${plot.cap.y}%`, visibility: hidden }}>
          {plot.cap.text}
        </span>
      )}
      {plot.pending !== null && (
        <span className="fxd-pending" style={{ left: `${plot.pending}%`, visibility: hidden }}>
          발표 전
        </span>
      )}
    </>
  );
}
