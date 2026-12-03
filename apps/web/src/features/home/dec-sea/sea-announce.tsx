"use client";

// 숨은 알림 한 줄 (작업 0436) — 숫자 칸 전체 대신 이것만 읽힘
import { useSeaAnnounce } from "./use-sea-announce";
import type { SeaCard } from "./sea-view";

export function SeaAnnounce({ cards }: { cards: SeaCard[] }) {
  const line = useSeaAnnounce(cards);
  return (
    <p data-testid="sea-announce" className="sr-only" aria-live="polite">
      {line}
    </p>
  );
}
