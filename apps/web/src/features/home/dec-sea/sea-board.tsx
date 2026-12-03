"use client";

// 출발 안내판 (작업 0436 · 시안 A) — 그리기만 · 낭독기에는 표(도시 · 1만원이면 · 물가 · 환율 신호) · 글자판은 장식(aria-hidden) · 처음 보일 때 한 번 넘어감
import type { CSSProperties } from "react";
import { SEA_COPY } from "./sea-copy";
import { SeaValue } from "./sea-value";
import { type SeaRow, shortBand } from "./sea-view";
import { useFlapOnce } from "./use-flap-once";

export function SeaBoard({ rows, date, note }: { rows: SeaRow[]; /** "12.02" */ date: string; note: string }) {
  const ref = useFlapOnce<HTMLDivElement>();
  return (
    <div ref={ref} className="sb-board">
      <p className="sb-bh">
        <span>{SEA_COPY.from}</span>
        {date && <span>{date} 기준</span>}
      </p>
      <table role="table" aria-label={SEA_COPY.boardName} className="sb-table">
        <thead role="rowgroup">
          <tr role="row" className="sb-cols">
            {SEA_COPY.columns.map((c) => (
              <th key={c} role="columnheader" scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((r, i) => (
            <tr key={r.code} role="row" data-testid="sea-board-row" data-code={r.code} className="sb-row">
              <th role="rowheader" scope="row" className="sb-place">
                <span className="sb-code" aria-hidden="true">
                  {r.code.split("").map((ch, j) => (
                    <i key={j} style={{ "--d": `${(i * 3 + j + 1) * 0.05}s` } as CSSProperties}>
                      {ch}
                    </i>
                  ))}
                </span>
                <span className="sb-city">{r.city}</span>
              </th>
              <td role="cell" className="sb-amt">
                <SeaValue value={r.tenKValue} testid="sea-rate">
                  <small>{r.tenKUnit}</small>
                </SeaValue>
              </td>
              <td role="cell" className="sb-price" data-high={String(r.price !== null && r.price > 100)}>
                <SeaValue value={r.price} />
              </td>
              <td role="cell" className="sb-sig">
                <SeaValue value={shortBand(r.band)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sb-note">{note}</p>
    </div>
  );
}
