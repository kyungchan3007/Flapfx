// 막대 그래프 — 0 기준선 · 음수는 아래(빨강) · 마지막 값과 점선 (작업 0536 · 0596)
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
        <>
          {/* 마지막 막대 끝 → 값 글자 점선 — 양수는 칸 맨 위 · 음수는 칸 맨 아래 */}
          <span data-testid="fx-cap-guide" aria-hidden="true" className="fxd-lead" data-negative={plot.cap.negative || undefined} style={{ left: `${plot.cap.x}%`, ...(plot.cap.negative ? { top: `${plot.cap.y}%` } : { height: `${plot.cap.y}%` }), visibility: hidden }} />
          <span data-testid="fx-end" aria-hidden="true" className="fxd-cap" data-negative={plot.cap.negative || undefined} style={{ left: `${plot.cap.x}%`, visibility: hidden }}>
            {plot.cap.text}
          </span>
        </>
      )}
    </>
  );
}
