"use client";
// 환율과 함께 보는 지표 — 달러 상세 "1년 흐름" 아래 카드 4장 (작업 0536 · 시안 2차)
//   받지 못해도 같은 카드 자리를 두고 설명 줄만 바꿔 높이가 같음
import { FxAnnounce } from "./fx-announce";
import { FxDriverCard } from "./fx-driver-card";
import { FxDriverRow } from "./fx-driver-row";
import { FxDriversTable } from "./fx-drivers-table";
import type { DriversView } from "./fx-drivers-view";
import { useFxDrivers } from "./use-fx-drivers";
import "./fx-drivers.css";
import { SUB_TITLE } from "@/shared/text/heading";

export function FxDrivers({ view }: { view: DriversView }) {
  const pick = useFxDrivers(view.months.length);
  return (
    <section data-testid="fx-drivers" aria-labelledby="fx-drivers-title" className="fxd">
      <h2 id="fx-drivers-title" className={SUB_TITLE}>
        환율과 함께 보는 지표
      </h2>
      <p className="fxd-sub">{view.failed ? "지표를 받지 못했습니다" : "같은 달 원/달러와 함께 봅니다."}</p>
      {/* 휴대폰(640 미만)은 카드 네 장 대신 한 줄씩 목록 (작업 0629) · 열은 이 목록이 정함 — 380 미만은 작은 그래프 칸이 빠짐 */}
      <ul data-testid="fx-list" className="fxd-list [--fxd-cols:minmax(0,1fr)_52px_minmax(6.25rem,auto)_0.5rem] max-[380px]:[--fxd-cols:minmax(0,1fr)_minmax(6.25rem,auto)_0.5rem]">
        {view.cards.map((card) => (
          <FxDriverRow key={card.id} card={card} months={view.months} axis={view.axis} />
        ))}
      </ul>
      <div className="fxd-cards">
        {view.cards.map((card) => (
          <FxDriverCard key={card.id} card={card} months={view.months} axis={view.axis} pick={pick} />
        ))}
      </div>
      <p className="fxd-foot">한국은행 ECOS · 원인 단정 제외</p>
      <FxAnnounce cards={view.cards} index={pick.announce} />
      <FxDriversTable table={view.table} />
    </section>
  );
}
