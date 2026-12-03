"use client";

// 칩 · 검색으로 고른 뒤 읽어 줄 한 줄 (작업 0436) — 고르기 전(저장값 복원 포함)에는 빈 글
import { useHeroDeckValue } from "../hero/use-hero-deck-context";
import { type SeaCard, announceLine } from "./sea-view";

export function useSeaAnnounce(cards: SeaCard[]): string {
  const { chosen } = useHeroDeckValue();
  const card = chosen ? cards.find((c) => c.country === chosen.country && c.city === chosen.city) : undefined;
  return card ? announceLine(card.city, card.rateText) : "";
}
