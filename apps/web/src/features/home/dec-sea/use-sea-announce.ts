"use client";

// 칩 · 검색으로 고른 뒤 읽어 줄 한 줄 (작업 0436) — 고르기 전(저장값 복원 포함)에는 빈 글
import type { PriceLevels } from "@hav/shared/prices";
import type { RateRow, SignalRow } from "../common/destinations";
import { pickFacts } from "../hero/hero-pick";
import { useHeroDeckValue } from "../hero/use-hero-deck-context";
import { type FareText, announceLine, fareOf, missingLine } from "./sea-view";

export type SeaPickData = { rates: RateRow[]; signals: SignalRow[]; levels: PriceLevels | null; windowDays: number; fares: Record<string, FareText> };

export function useSeaAnnounce(data: SeaPickData): string {
  const { chosen } = useHeroDeckValue();
  if (!chosen) return "";
  const facts = pickFacts(chosen, data.rates, data.signals, data.levels, data.windowDays);
  const note = missingLine({ rate: facts.rateText !== null, price: facts.priceText !== null, fare: fareOf(data.fares, chosen.city) !== null });
  return announceLine(chosen.city, facts.rateText, note);
}
