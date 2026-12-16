// 막대 카드의 휴대폰 모양 — 달마다 한 줄 가로 막대 (작업 0595) · 그리기만
//   폭 592 미만에서만 보임(CSS) · 값이 비거나 못 받아도 자리 높이는 같음 · 같은 값이 아래 지표 표에 있어 aria-hidden
import type { BarRows } from "./fx-drivers-view";

export function FxBarRows({ list }: { list: BarRows }) {
  return (
    <div data-testid="fx-rows" aria-hidden="true" className="fxd-rows grid min-[592px]:hidden">
      {list.rows.map((row) => (
        <div key={row.month} data-testid="fx-row" data-last={row.latest || undefined} className="fxd-row">
          <span className="fxd-row-month">{row.month}</span>
          <span className="fxd-row-track">
            {list.zero !== null && <span data-testid="fx-row-zero" className="fxd-row-zero" style={{ left: `${list.zero}%` }} />}
            {row.bar && <span data-testid="fx-row-bar" className="fxd-row-bar" data-negative={row.bar.negative || undefined} style={{ left: `${row.bar.left}%`, width: `${row.bar.width}%` }} />}
          </span>
          <span data-testid="fx-row-value" className="fxd-row-value">
            {row.text}
          </span>
        </div>
      ))}
      {list.pending && (
        <p data-testid="fx-rows-pending" className="fxd-rows-note">
          {list.pending}
        </p>
      )}
      {list.empty && (
        <p data-testid="fx-rows-empty" className="fxd-rows-note">
          {list.empty}
        </p>
      )}
    </div>
  );
}
