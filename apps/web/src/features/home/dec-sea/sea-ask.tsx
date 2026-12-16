"use client";

// 엽서 장의 입력칸 · 칩 · 숫자 칸 (작업 0436) — 기본 hero 의 HeroAsk 를 그대로 씀 · 제안 거르기 함수가 있어 브라우저 쪽에서 붙임
import { type AskVariant, HeroAsk } from "../hero/hero-ask";
import { SEA_COPY } from "./sea-copy";
import { seaChips, seaHits } from "./sea-deck";
import { seaAirport } from "./sea-places";
import { SeaValue } from "./sea-value";
import { useSeaAsk } from "./use-sea-ask";
import type { FareText } from "./sea-view";

const ASK: AskVariant = {
  testid: { search: "sea-search", go: "sea-go", sub: "sea-sub", chip: "sea-chip", suggestCode: "sea-suggest-code" },
  placeholder: SEA_COPY.placeholder,
  button: SEA_COPY.button,
  hint: SEA_COPY.hint,
  chips: seaChips(),
  find: seaHits,
  codeOf: seaAirport,
  facts: { prefix: "sea", live: false, alwaysMine: true, none: <SeaValue value={null} /> },
};

const NO_FARES: Record<string, FareText> = {};
const NO_NOTICES: Record<string, string> = {};

export function SeaAsk({ fares = NO_FARES, notices = NO_NOTICES }: { fares?: Record<string, FareText>; notices?: Record<string, string> }) {
  return <HeroAsk variant={useSeaAsk(ASK, fares, notices)} />;
}
