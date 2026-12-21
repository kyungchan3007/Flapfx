"use client";

// 휴대폰 지표 시트 안 — 그 카드의 원래 그래프를 한 장 (작업 0629) · 자기 고른 달 상태를 써서 구역의 고른 달과 섞이지 않고 닫으면 처음으로 돌아감
import { FxAnnounce } from "./fx-announce";
import { FxDriverCard } from "./fx-driver-card";
import type { DriverCard } from "./fx-drivers-view";
import { useFxDrivers } from "./use-fx-drivers";

export function FxSheetBody({ card, months, axis }: { card: DriverCard; months: string[]; axis: [string, string] }) {
  const pick = useFxDrivers(months.length);
  return (
    <div className="fxd fxd-sheet">
      <FxDriverCard card={card} months={months} axis={axis} pick={pick} />
      <FxAnnounce cards={[card]} index={pick.announce} />
    </div>
  );
}
