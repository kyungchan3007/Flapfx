// 입력 두 칸 + 예산 칩 (작업 0537)
import { useInputFilter } from "@hav/ui/hooks/input/use-input-filter";
import { WON } from "@hav/ui/lib/input/input-filter";
import { CHIPS } from "./budget-rank";
import type { useBudgetRank } from "./use-budget-rank";

export function BudgetInputs({ budget, daily, choose }: ReturnType<typeof useBudgetRank>) {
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
        {CHIPS.map((chip) => (
          <button key={chip.value} type="button" className="bud-chip" aria-pressed={budget.typed === chip.value} onClick={() => choose(chip.value)}>
            {chip.text}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {field.announce}
      </p>
    </div>
  );
}
