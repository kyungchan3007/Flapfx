"use client";
// 예산으로 여행지 찾기 /budget (작업 0537 · 시안 1차) — 입력 → 요약 카드 → 합계 싼 순 목록
//   줄 수는 자료의 도시 수 그대로 · 예산이 바뀌면 나눔 줄 위치만 바뀌어 높이가 같음
import type { AirfareCalendar } from "@hav/shared/airfare";
import type { PriceLevels } from "@hav/shared/prices";
import { PageFooter } from "@hav/ui/layout/page-footer";
import { TextLink } from "@hav/ui/text/text-link";
import type { CSSProperties } from "react";
import { SiteNav } from "@/shared/nav/site-nav";
import { BudgetInputs } from "./budget-inputs";
import { rankBudget } from "./budget-rank";
import { BudgetRow } from "./budget-row";
import { BudgetSummary } from "./budget-summary";
import { useBudgetRank } from "./use-budget-rank";
import "./budget.css";

export function BudgetPage({ calendar, levels }: { calendar: AirfareCalendar | null; levels: PriceLevels | null }) {
  const input = useBudgetRank();
  const view = rankBudget({ calendar, levels, budget: input.budget.value, daily: input.daily.value });
  const row = (r: (typeof view.rows)[number]) => <BudgetRow key={r.city} row={r} line={view.line} />;
  return (
    <>
      <SiteNav page="budget" />
      <main data-testid="budget-page" className="bud">
        <div className="bud-head" style={{ "--chars": view.title.length } as CSSProperties}>
          <p className="bud-eyebrow">예산으로 여행지 찾기</p>
          <h1>{view.title}</h1>
          <p className="bud-lede">항공권 + 7일 체류비, 싼 곳부터</p>
        </div>
        <div className="bud-top">
          <BudgetInputs {...input} />
          <BudgetSummary summary={view.summary} />
        </div>
        {view.failed ? (
          <p className="bud-failed">자료를 받지 못했습니다</p>
        ) : (
          <>
            <p className="bud-legend" aria-hidden="true">
              <span data-key="air">항공권</span>
              <span data-key="stay">체류비 7일</span>
              <span data-key="limit">예산</span>
            </p>
            <ol data-testid="budget-list" aria-label="합계가 싼 순 도시" className="bud-list">
              {view.inside.map(row)}
              <li data-testid="budget-sep" className="bud-sep">{`예산을 넘는 곳 ${view.outside.length}곳`}</li>
              {view.outside.map(row)}
            </ol>
          </>
        )}
        <div className="bud-foot">
          {view.dateLine && (
            <p>
              <span className="bud-date-long">{view.dateLine}</span>
              <span className="bud-date-short">{view.dateShort}</span>
            </p>
          )}
          {view.skipped.length > 0 && <p data-testid="budget-skipped">{`물가 자료가 없어 뺀 도시 · ${view.skipped.join(" · ")}`}</p>}
        </div>
      </main>
      <PageFooter width="max-w-6xl">
        자료: 세계은행 · IMF 외 ·{" "}
        <TextLink href="/about" className="whitespace-nowrap">
          출처 전체 · 판단 기준
        </TextLink>
      </PageFooter>
    </>
  );
}
