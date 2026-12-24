"use client";

// 함께 쓰는 예산 상태를 읽는 통로 (작업 0643) — BudgetProvider 밖(나라 상세)에서는 null
import { createContext, useContext } from "react";
import type { useBudgetPlanner } from "./use-budget-planner";

export const BudgetContext = createContext<ReturnType<typeof useBudgetPlanner> | null>(null);

export const useBudgetState = () => useContext(BudgetContext);
