"use client";
// 환율과 함께 보는 지표 — 달러 상세 "1년 흐름" 아래 카드 4장 (작업 0536 · 시안 2차)
//   받지 못해도 같은 카드 자리를 두고 설명 줄만 바꿔 높이가 같음
import { FxDriverCard } from "./fx-driver-card";
import { FxDriversTable } from "./fx-drivers-table";
import type { DriversView } from "./fx-drivers-view";
import { useFxDrivers } from "./use-fx-drivers";
import "./fx-drivers.css";

export function FxDrivers({ view }: { view: DriversView }) {
  const pick = useFxDrivers(view.months.length);
  return (
    <section data-testid="fx-drivers" aria-labelledby="fx-drivers-title" className="fxd">
      <h2 id="fx-drivers-title" className="text-[1.375rem] font-bold tracking-display text-fg sm:text-[1.75rem]">
        환율과 함께 보는 지표
      </h2>
      <p className="fxd-sub">{view.failed ? "지표를 받지 못했습니다" : "같은 달 원/달러와 함께 봅니다."}</p>
      <div className="fxd-cards">
        {view.cards.map((card) => (
          <FxDriverCard key={card.id} card={card} months={view.months} axis={view.axis} pick={pick} />
        ))}
      </div>
      <p className="fxd-foot">한국은행 ECOS · 원인 단정 아님</p>
      <p aria-live="polite" className="sr-only">
        {pick.announce !== null &&
          view.cards.map((card) => {
            const tip = card.tips[pick.announce!];
            return tip && <span key={card.id}>{`${card.title} ${tip.title} ${tip.rows.map((r) => r.text).join(", ")}. `}</span>;
          })}
      </p>
      <FxDriversTable table={view.table} />
    </section>
  );
}
