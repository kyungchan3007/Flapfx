"use client";

// 엽서 장의 입력칸 · 칩 · 숫자 칸 (작업 0436) — 기본 hero 의 HeroAsk 를 그대로 씀 · 제안 거르기 함수가 있어 브라우저 쪽에서 붙임
import { type AskVariant, HeroAsk } from "../hero/hero-ask";
import { useMemo } from "react";
import { SEA_COPY } from "./sea-copy";
import { seaDetail } from "./sea-detail";
import { seaChips, seaHits } from "./sea-deck";
import { seaAirport } from "./sea-places";
import type { FareText } from "./sea-view";

const ASK: AskVariant = {
  testid: { search: "sea-search", go: "sea-go", sub: "sea-sub", chip: "sea-chip", suggestCode: "sea-suggest-code" },
  placeholder: SEA_COPY.placeholder,
  button: SEA_COPY.button,
  hint: SEA_COPY.hint,
  chips: seaChips(),
  find: seaHits,
  codeOf: seaAirport,
  facts: { prefix: "sea", live: false, alwaysMine: true },
};

export function SeaAsk({ fares = {} }: { fares?: Record<string, FareText> }) {
  const variant = useMemo(() => ({ ...ASK, facts: { ...ASK.facts, detail: seaDetail(fares) } }), [fares]);
  return <HeroAsk variant={variant} />;
}
