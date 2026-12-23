// 숫자 · 금액(예: "(685,748원)" · "27.5만 원" · "2.5배")은 줄 중간에서 쪼개지지 않게
import { noBreakParts } from "./airfare-view";

export function NoBreak({ text }: { text: string }) {
  return noBreakParts(text).map(({ part, keep }, i) =>
    keep ? (
      <span key={i} className="whitespace-nowrap">{part}</span>
    ) : (
      part
    ),
  );
}
