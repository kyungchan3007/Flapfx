"use client";
// 예산으로 여행지 찾기 /budget (작업 0537 · 시안 1차) — 입력 → 요약 카드 → 합계 싼 순 목록
//   줄 수는 자료의 도시 수 그대로 · 예산이 바뀌면 나눔 줄 위치만 바뀌어 높이가 같음
import type { AirfareCalendar } from "@hav/shared/airfare";
import type { PriceLevels } from "@hav/shared/prices";
import { PageFooter } from "@hav/ui/layout/page-footer";
import { TextLink } from "@hav/ui/text/text-link";
import type { CSSProperties } from "react";
import { SiteNav } from "@/shared/nav/site-nav";
import { TripSwitch } from "@/shared/nav/trip-switch";
import { BudgetInputs } from "./budget-inputs";
import { DEFAULT_CHIP, rankBudget } from "./budget-rank";
import { BudgetList } from "./budget-list";
import { budgetMoreRows } from "./budget-more";
import { BudgetSummary } from "./budget-summary";
import { useBudgetRank } from "./use-budget-rank";
import "./budget.css";
import { UpdatesLink } from "@/shared/footer/updates-link";
import { FaqSection } from "@/shared/faq/faq-section";
import { MoreRow, MoreSection } from "@/shared/more/more-section";
import { budgetFaq } from "./budget-faq";

/** pageBudget — 금액별 고정 페이지의 금액 (/budget 은 없음 · 기본 100만원) */
export function BudgetPage({ calendar, levels, pageBudget }: { calendar: AirfareCalendar | null; levels: PriceLevels | null; pageBudget?: number }) {
  const input = useBudgetRank(pageBudget ?? DEFAULT_CHIP.value);
  const view = rankBudget({ calendar, levels, budget: input.budget.value, daily: input.daily.value });
  return (
    <>
      <SiteNav page="budget" />
      <main data-testid="budget-page" className="bud">
        <TripSwitch page="budget" />
        <div className="bud-head" style={{ "--chars": view.title.length, "--answer-chars": view.answer?.length ?? 1 } as CSSProperties}>
          <p className="bud-eyebrow">예산으로 여행지 찾기</p>
          <h1>{view.title}</h1>
          {/* 문장이 없어도 줄 자리는 그대로 — 아래 요소가 움직이지 않게 */}
          <p className="bud-lede" aria-hidden={view.answer ? undefined : true}>
            {view.answer ?? "\u00a0"}
          </p>
        </div>
        <div className="bud-top">
          <BudgetInputs {...input} pageBudget={pageBudget} />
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
            <BudgetList view={view} />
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
        {budgetMoreRows(view.rows.length).map((r) => (
          <MoreSection key={r.id}>
            <MoreRow id={r.id} title={r.title} note={r.note}>
              <BudgetList view={view} inSheet />
            </MoreRow>
          </MoreSection>
        ))}
        <FaqSection id="budget-faq" title="예산 여행, 자주 묻는 질문" items={budgetFaq(view, input.budget.value, input.daily.value)} />
      </main>
      <PageFooter width="max-w-6xl">
        자료: 세계은행 · IMF 외 ·{" "}
        <TextLink href="/about" className="whitespace-nowrap">
          출처 전체 · 판단 기준
        </TextLink>
        <UpdatesLink />
      </PageFooter>
    </>
  );
}
