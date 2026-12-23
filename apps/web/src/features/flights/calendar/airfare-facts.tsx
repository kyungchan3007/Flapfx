// 요일 · 차이 요약 두 항목 (작업 0234 → 0642) — 본문 달력과 휴대폰 "가장 싼 요일" 시트가 함께 씀 · fold 는 휴대폰에서 접는 본문 쪽
import type { CityView } from "./airfare-view";
import { NoBreak } from "./no-break";

export function AirfareFacts({ facts, fold = false }: { facts: CityView["facts"]; fold?: boolean }) {
  return (
    <dl data-phone-fold={fold ? "" : undefined} className="af-facts">
      {[facts.weekday, facts.spread].map((f) => (
        <div key={f.label} data-testid="airfare-fact">
          <dt>{f.label}</dt>
          <dd className="big">{f.big}</dd>
          <dd className="say">
            <NoBreak text={f.say} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
