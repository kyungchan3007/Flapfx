"use client";

// 엽서 장 입력칸 구성에 도시별 숫자 칸 글(12월 항공권)을 붙임 (작업 0437) — 값이 같으면 같은 구성
import { useMemo } from "react";
import type { AskVariant } from "../hero/hero-ask";
import { seaDetail } from "./sea-detail";
import type { FareText } from "./sea-view";

export function useSeaAsk(base: AskVariant, fares: Record<string, FareText>, notices: Record<string, string>): AskVariant {
  return useMemo(() => ({ ...base, facts: { ...base.facts, detail: seaDetail(fares, notices) } }), [base, fares, notices]);
}
