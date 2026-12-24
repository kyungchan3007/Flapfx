// 합계가 싼 순 목록 (작업 0537 → 0642 에 떼어 냄) — 본문과 휴대폰 "모두 보기" 시트가 함께 씀
//   본문: 여섯째 곳부터와 나눔 줄은 휴대폰에서 접음 (예산에 따라 줄이 생겼다 없어지면 높이가 움직임) · 시트: 전부
import { PHONE_CITIES } from "./budget-more";
import type { rankBudget } from "./budget-rank";
import { BudgetRow } from "./budget-row";

export function BudgetList({ view, inSheet = false }: { view: ReturnType<typeof rankBudget>; inSheet?: boolean }) {
  const fold = (i: number) => !inSheet && i >= PHONE_CITIES;
  return (
    <ol data-testid="budget-list" aria-label="합계가 싼 순 도시" className="bud-list">
      {view.inside.map((r, i) => (
        <BudgetRow key={r.city} row={r} line={view.line} fold={fold(i)} />
      ))}
      <li data-testid="budget-sep" data-phone-fold={inSheet ? undefined : ""} className="bud-sep">{`예산을 넘는 곳 ${view.outside.length}곳`}</li>
      {view.outside.map((r, i) => (
        <BudgetRow key={r.city} row={r} line={view.line} fold={fold(view.inside.length + i)} />
      ))}
    </ol>
  );
}
