// 고른 달 낭독 — 키보드로 고른 달의 말풍선 글을 읽어 줌 (작업 0536 · 0629 에 fx-drivers.tsx 에서 옮김) · 구역(카드 네 장)과 휴대폰 시트(그 카드 하나)가 함께 씀
import type { DriverCard } from "./fx-drivers-view";

export function FxAnnounce({ cards, index }: { cards: DriverCard[]; index: number | null }) {
  return (
    <p aria-live="polite" className="sr-only">
      {index !== null &&
        cards.map((card) => {
          const tip = card.tips[index];
          return tip && <span key={card.id}>{`${card.title} ${tip.title} ${tip.rows.map((r) => r.text).join(", ")}. `}</span>;
        })}
    </p>
  );
}
