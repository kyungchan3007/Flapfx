"use client";

// 환전 상태를 본문 카드와 "더 보기" 시트가 함께 씀 (작업 0643) — 시트를 닫았다 열어도 넣은 금액이 남음
import type { FxRate } from "@hav/shared/fx";
import { type ReactNode, createContext, useContext } from "react";
import { useConverter } from "./use-converter";

const ConverterContext = createContext<ReturnType<typeof useConverter> | null>(null);

export function ConverterProvider({ rate, children }: { rate: FxRate; children: ReactNode }) {
  return <ConverterContext.Provider value={useConverter(rate)}>{children}</ConverterContext.Provider>;
}

export function useConverterState() {
  const state = useContext(ConverterContext);
  if (!state) throw new Error("ConverterProvider 가 필요합니다");
  return state;
}
