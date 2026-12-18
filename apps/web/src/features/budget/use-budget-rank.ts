"use client";
// 예산 · 하루 쓰는 돈 입력 (작업 0537) — 칸을 비우면 마지막으로 읽은 값으로 계속 보임 · 입력은 이 화면 상태에만
import { useState } from "react";
import { parseDaily } from "@hav/shared/travel";
import { DEFAULT_DAILY } from "./budget-rank";

function useAmount(initial: string) {
  const [state, setState] = useState({ text: initial, value: parseDaily(initial)! });
  const set = (text: string) => setState((cur) => ({ text, value: parseDaily(text) ?? cur.value }));
  return { text: state.text, value: state.value, set, typed: parseDaily(state.text) };
}

export function useBudgetRank(initialBudget: number) {
  const budget = useAmount(initialBudget.toLocaleString("ko-KR"));
  const daily = useAmount(DEFAULT_DAILY.toLocaleString("ko-KR"));
  /** 칩 값을 칸에도 같은 모양(쉼표)으로 */
  const choose = (value: number) => budget.set(value.toLocaleString("ko-KR"));
  return { budget, daily, choose };
}
