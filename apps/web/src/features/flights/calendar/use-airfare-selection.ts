// 달력에서 고른 도시 · 고른 날 — 본문과 휴대폰 더 보기 시트가 함께 씀 (작업 0642) · 감싸는 틀(airfare-provider)이 없으면 혼자 가짐
import { createContext, useContext, useState } from "react";
import type { AirfareItem } from "./use-airfare-calendar";

export function useAirfareSelectionState(items: AirfareItem[]) {
  const [airport, setAirport] = useState(items[0]?.city.airport ?? "");
  const [sel, setSel] = useState(items[0]?.view.bestIndex ?? 0);
  return { items, airport, sel, setAirport, setSel };
}

export const AirfareSelectionContext = createContext<ReturnType<typeof useAirfareSelectionState> | null>(null);

export const useSharedAirfare = () => useContext(AirfareSelectionContext);

export function useAirfareSelection(items: AirfareItem[]) {
  const shared = useSharedAirfare();
  const own = useAirfareSelectionState(items);
  return shared ?? own;
}
