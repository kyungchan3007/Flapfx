"use client";

// 숨은 알림 한 줄 (작업 0436) — 숫자 칸 전체 대신 이것만 읽힘
import { type SeaPickData, useSeaAnnounce } from "./use-sea-announce";

export function SeaAnnounce({ data }: { data: SeaPickData }) {
  const line = useSeaAnnounce(data);
  return (
    <p data-testid="sea-announce" className="sr-only" aria-live="polite">
      {line}
    </p>
  );
}
