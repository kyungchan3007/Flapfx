"use client";

// 여행 예산 계산 — 새 디자인(작업 0220 · 시안 B): 첫 화면 오른쪽 흰 카드 · 나라 · 한국에서 하루 쓰는 돈 · 일수 → 같은 생활이면 그 나라에서 하루 · 전체 (원 · 현지 통화) (작업 0088)
//   계산 기능은 그대로 (budget.ts · 같은 입력 → 같은 금액) · 입력은 이 화면 상태에만 (보내지 않음) · 물가 기준 연도 · 환율 기준일을 같이 (TRV-01 · TRV-03)
//   전체 금액은 화면에 처음 들어올 때만 카운트업 (입력을 바꾸면 바로 바뀜) · 카드가 파랑 면과 하늘 면 경계에 걸침은 price-page 가 맞춤
import type { TravelRow } from "@hav/shared/travel";
import { FieldLabel, Input, Select } from "@hav/ui/form/field";
import { DataEmpty } from "@hav/ui/feedback/data-empty";
import { CountUp } from "@hav/ui/motion/count-up";
import { SectionTitle } from "@hav/ui/text/heading";
import { DAYS, WON } from "@hav/ui/lib/input/input-filter";
import { useInputFilter } from "@hav/ui/hooks/input/use-input-filter";
import { useContext } from "react";
import { BudgetContext } from "./budget-provider";
import { budgetNote, wonText } from "./budget";
import { type Latest, useBudgetPlanner } from "./use-budget-planner";

type Props = { rows: TravelRow[]; latestOf: Record<string, Latest>; className?: string; /** 처음 고를 나라 (나라 페이지) — 없으면 지금 규칙 */ initial?: string | null; /** "더 보기" 시트 안 — 카드 틀 · 제목 · 정해진 id 없이 (작업 0643) */ inSheet?: boolean };

/** 위에 BudgetProvider 가 있으면(여행 물가) 그 상태를 · 없으면(나라 상세) 자기 상태를 씀 */
export function BudgetPlanner(props: Props) {
  const shared = useContext(BudgetContext);
  return shared ? <BudgetCard {...props} state={shared} /> : <OwnBudget {...props} />;
}

function OwnBudget(props: Props) {
  const state = useBudgetPlanner(props.rows, props.latestOf, props.initial ?? null);
  return <BudgetCard {...props} state={state} />;
}

function BudgetCard({ className = "", inSheet = false, state }: Props & { state: ReturnType<typeof useBudgetPlanner> }) {
  const { sorted, country, setCountry, daily, setDaily, days, setDays, row, d, n, latest, empty, budget: b } = state;
  const field = useInputFilter();
  const dailyMax = inSheet ? "budget-sheet-daily-max" : "daily-max";
  const daysMax = inSheet ? "budget-sheet-days-max" : "days-max";
  const frame = inSheet ? "" : "scroll-mt-(--hav-nav-h) rounded-[1.5rem] border border-line bg-card px-5 py-6 shadow-ticket sm:px-8 sm:py-8 lg:px-[30px] lg:pt-7 lg:pb-[26px]";

  return (
    <section id={inSheet ? undefined : "budget"} data-testid="budget" aria-labelledby={inSheet ? undefined : "budget-title"} aria-label={inSheet ? "여행 하루 예산" : undefined} className={`${frame} text-fg flex flex-col ${className}`}>
      {!inSheet && (
        <SectionTitle id="budget-title" className="text-[1.75rem] leading-tight text-fg">
          여행 하루 예산
        </SectionTitle>
      )}
      <form className="mt-5 first:mt-0 grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]" onSubmit={(e) => e.preventDefault()}>
        <div className="sm:col-span-2">
          <FieldLabel label="나라">
            <Select className="lg:h-16" value={country} onChange={(e) => setCountry(e.target.value)}>
              {sorted.map((r) => (
                <option key={r.country} value={r.country}>
                  {r.name}
                </option>
              ))}
            </Select>
          </FieldLabel>
        </div>
        <div className="relative">
          <FieldLabel label="한국에서 하루 쓰는 돈 (원)">
            <Input className="lg:h-16" inputMode="numeric" autoComplete="off" {...field.bind(daily, (e) => setDaily(e.target.value), WON, "daily")} aria-invalid={d == null} aria-describedby={field.note("daily") ? dailyMax : undefined} />
          </FieldLabel>
          {/* 칸 사이 빈틈에 겹쳐 띄움 — 아래가 밀리지 않음 · 이름(label) 밖 */}
          {field.note("daily") && (
            <p id={dailyMax} className="absolute top-full left-0 text-[0.75rem] leading-4 whitespace-nowrap text-expensive">
              {field.note("daily")}
            </p>
          )}
        </div>
        <div className="relative">
          <FieldLabel label="일수">
            <Input className="lg:h-16" inputMode="numeric" autoComplete="off" {...field.bind(days, (e) => setDays(e.target.value), DAYS, "days")} aria-invalid={n == null} aria-describedby={field.note("days") ? daysMax : undefined} />
          </FieldLabel>
          {/* 칸 사이 빈틈에 겹쳐 띄움 — 아래가 밀리지 않음 · 이름(label) 밖 */}
          {field.note("days") && (
            <p id={daysMax} className="absolute top-full left-0 text-[0.75rem] leading-4 whitespace-nowrap text-expensive">
              {field.note("days")}
            </p>
          )}
        </div>
      </form>
      <p data-testid="input-max-announce" className="sr-only" aria-live="polite">
        {field.announce}
      </p>

      <div className="mt-5 flex flex-1 flex-col border-t-2 border-dashed border-line pt-5" aria-live="polite">
        {!row ? null : empty ? (
          <DataEmpty {...empty} />
        ) : d == null ? (
          <p className="text-small text-expensive">하루 예산은 1원 이상의 정수로 넣어 주세요.</p>
        ) : n == null ? (
          <p className="text-small text-expensive">일수는 1 ~ 365일로 넣어 주세요.</p>
        ) : (
          b && (
            <>
              <p data-testid="budget-day" className="text-small font-bold text-fg-2">
                하루 약 {wonText(b.dailyWon)}
              </p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-3 text-fg">
                <span className="text-body font-bold text-fg-2">{n}일 약</span>
                <span data-testid="budget-total" className="text-[2.25rem] leading-tight font-bold tracking-display tabular-nums sm:text-[3rem] lg:text-[3rem]">
                  <CountUp value={b.totalWon} suffix="원" />
                </span>
              </p>
              <div aria-hidden className="flex-1" />
              <p data-testid="budget-note" className="mt-3 text-note">
                {budgetNote(row.year, b.dailyLocal != null && row.currency && latest ? { value: b.dailyLocal, code: row.currency, date: latest.date } : null)}
              </p>
            </>
          )
        )}
      </div>
    </section>
  );
}
