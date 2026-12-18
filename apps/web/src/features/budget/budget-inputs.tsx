// 입력 두 칸 + 예산 칩 (작업 0537) — 칩은 금액별 고정 페이지 링크 (작업 0560)
import { useInputFilter } from "@hav/ui/hooks/input/use-input-filter";
import { WON } from "@hav/ui/lib/input/input-filter";
import Link from "next/link";
import { CHIPS, budgetPath } from "./budget-rank";
import type { useBudgetRank } from "./use-budget-rank";

export function BudgetInputs({ budget, daily, choose, pageBudget }: ReturnType<typeof useBudgetRank> & { pageBudget?: number }) {
  const field = useInputFilter();
  const fields = [
    { id: "budget-total-won", label: "예산 (1명)", amount: budget },
    { id: "budget-daily-won", label: "하루 쓰는 돈 (한국 기준)", amount: daily },
  ];
  return (
    <div className="bud-controls">
      <div className="bud-fields">
        {fields.map(({ id, label, amount }) => (
          <div key={id} className="bud-field">
            <label htmlFor={id}>{label}</label>
            <span className="bud-box">
              <input id={id} inputMode="numeric" autoComplete="off" {...field.bind(amount.text, (e) => amount.set(e.target.value), WON, id)} />
              <span aria-hidden="true">원</span>
            </span>
          </div>
        ))}
      </div>
      <div className="bud-chips" role="group" aria-label="예산 고르기">
        {CHIPS.map((chip) => {
          const current = pageBudget === chip.value;
          return (
            // 지금 페이지 칩은 주소가 그대로라 칸의 값만 되돌림
            <Link key={chip.value} href={budgetPath(chip.slug)} scroll={false} className="press bud-chip" data-on={budget.typed === chip.value || undefined} aria-current={current ? "page" : undefined} onClick={current ? () => choose(chip.value) : undefined}>
              {chip.text}
            </Link>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {field.announce}
      </p>
    </div>
  );
}
