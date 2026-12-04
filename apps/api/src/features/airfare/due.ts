// 이 회차에서 받을 도시 판단 (작업 0234) — 월 · 수 · 금만 · 그날 이미 받은 도시는 건너뜀 (재시도 회차는 그날 못 받은 도시만 다시 · 평소 한 달 약 208회)
import { weekdayOf } from "../../shared/plain/date";
import { AIRFARE_CITIES } from "./sources/serpapi";

/** 한국 날짜(YYYY-MM-DD)가 월 · 수 · 금인가 — 날짜 글자를 UTC 로 읽어 시간대 영향 없음 */
export function isAirfareDay(today: string): boolean {
  const dow = weekdayOf(today); // 0=일
  return dow === 1 || dow === 3 || dow === 5;
}

/** 오늘 받을 공항 코드 — 월 · 수 · 금이 아니면 [] · 이미 받은 공항은 뺌(순서 유지) */
export function airfareDue(today: string, fetchedToday: readonly string[]): string[] {
  if (!isAirfareDay(today)) return [];
  const done = new Set(fetchedToday);
  return AIRFARE_CITIES.map((c) => c.airport).filter((a) => !done.has(a));
}
