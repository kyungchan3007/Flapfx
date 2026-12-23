// 순위 한 줄 — 순위 · 국기와 도시 · 막대(항공권 + 체류비 · 예산 선) · 합계 (작업 0537)
import { Flag } from "@hav/ui/data/flag";
import type { BudgetRow as Row } from "./budget-rank";

export function BudgetRow({ row, line, fold = false }: { row: Row; line: number; fold?: boolean }) {
  return (
    <li data-testid="budget-row" data-city={row.city} className="bud-row" data-over={row.over || undefined} data-phone-fold={fold ? "" : undefined}>
      <span className="bud-rank">{row.rank}</span>
      <div className="bud-who">
        <span aria-hidden="true">
          <Flag country={row.flag} label={row.nation} className="h-4 w-6" />
        </span>
        <div>
          <b>{row.city}</b>
          <span className="bud-nation">
            {row.nation}
            {row.imf && <em>물가 IMF</em>}
          </span>
        </div>
      </div>
      <div data-testid="budget-bar" role="img" aria-label={row.label} className="bud-bar">
        <span className="bud-air" style={{ width: `${row.airShare}%` }} />
        <span className="bud-stay" style={{ width: `${row.stayShare}%` }} />
        <span className="bud-limit" style={{ left: `${line}%` }} />
      </div>
      <div className="bud-sum">
        <b data-testid="budget-total">{row.totalText}</b>
        <span>{row.rest}</span>
      </div>
    </li>
  );
}
