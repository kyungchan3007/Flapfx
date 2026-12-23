"use client";

// 환전 상태를 읽는 통로 (작업 0643) — 값은 ConverterProvider 가 채움
import { createContext, useContext } from "react";
import type { useConverter } from "./use-converter";

export const ConverterContext = createContext<ReturnType<typeof useConverter> | null>(null);

export function useConverterState() {
  const state = useContext(ConverterContext);
  if (!state) throw new Error("ConverterProvider 가 필요합니다");
  return state;
}
