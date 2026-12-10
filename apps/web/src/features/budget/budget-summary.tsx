// 요약 카드 — "N곳" + 두 줄 (작업 0537)
import type { BudgetRank } from "./budget-rank";

export function BudgetSummary({ summary }: { summary: BudgetRank["summary"] }) {
  return (
    <div data-testid="budget-summary" aria-live="polite" className="bud-summary">
      <p className="bud-count">{summary.count}</p>
      <p className="bud-line">{summary.lines[0] || " "}</p>
      <p className="bud-line">{summary.lines[1] || " "}</p>
    </div>
  );
}
