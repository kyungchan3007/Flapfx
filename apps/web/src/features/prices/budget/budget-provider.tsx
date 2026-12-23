"use client";

// 예산 상태를 본문 카드와 "더 보기" 시트가 함께 씀 (작업 0643) — 시트를 닫았다 열어도 넣은 값이 남음
import type { TravelRow } from "@hav/shared/travel";
import { type ReactNode, createContext } from "react";
import { type Latest, useBudgetPlanner } from "./use-budget-planner";

export const BudgetContext = createContext<ReturnType<typeof useBudgetPlanner> | null>(null);

export function BudgetProvider({ rows, latestOf, children }: { rows: TravelRow[]; latestOf: Record<string, Latest>; children: ReactNode }) {
  return <BudgetContext.Provider value={useBudgetPlanner(rows, latestOf)}>{children}</BudgetContext.Provider>;
}
