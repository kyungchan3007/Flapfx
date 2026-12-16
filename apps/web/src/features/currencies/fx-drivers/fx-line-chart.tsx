// 두 선 그래프 (한국 · 미국) — 눈금 · 사이 칠 · 끝 점 · 끝 값 (작업 0536)
import type { LinePlot, Tip } from "./fx-drivers-view";

export function FxLineChart({ plot, tip }: { plot: LinePlot; tip: Tip | null }) {
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {plot.ticks.map((t) => (
          <line key={t.text} x1="0" x2="100" y1={t.y} y2={t.y} className="fxd-grid" />
        ))}
        {plot.band && <path d={plot.band} className="fxd-band" />}
        {plot.lines.map((l) => l.path && <path key={l.country} d={l.path} className="fxd-line" data-country={l.country} />)}
        {plot.lines.map((l) => l.later && <path key={l.country} d={l.later} className="fxd-line" data-country={l.country} data-later />)}
      </svg>
      {plot.mark && (
        <span aria-hidden="true">
          <span className="fxd-mark" style={{ left: `${plot.mark.x}%` }} />
          <span data-testid="fx-mark" className="fxd-mark-text" style={{ left: `calc(${plot.mark.x}% + 4px)` }}>
            {plot.mark.text}
          </span>
        </span>
      )}
      {plot.ticks.map((t) => (
        <span key={t.text} aria-hidden="true" className="fxd-tick" style={{ top: `${t.y}%` }}>
          {t.text}
        </span>
      ))}
      {plot.lines.map(
        (l) =>
          l.end && (
            <span key={l.country} aria-hidden="true">
              <span className="fxd-dot" data-country={l.country} style={{ left: `${l.end.x}%`, top: `${l.end.y}%` }} />
              <span data-testid="fx-end" className="fxd-end" style={{ top: `${l.end.labelY}%`, visibility: tip ? "hidden" : undefined }}>
                {l.end.text}
              </span>
            </span>
          ),
      )}
      {tip?.dots.map((d) => (
        <span key={d.country} aria-hidden="true" className="fxd-dot" data-country={d.country} style={{ left: `${d.x}%`, top: `${d.y}%` }} />
      ))}
    </>
  );
}
