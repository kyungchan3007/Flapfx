// 이 회차에서 받을 도시 판단 (작업 0234) — 월 · 수 · 금만 · 도시의 요일 등급(작업 0533) · 그날 이미 받은 도시는 건너뜀 (재시도 회차는 그날 못 받은 도시만 다시)
import { weekdayOf } from "../../shared/plain/date";
import { AIRFARE_CITIES } from "./sources/serpapi";

/** 등급 → 받는 요일 (0=일) */
const AIRFARE_DAYS: Record<(typeof AIRFARE_CITIES)[number]["days"], readonly number[]> = {
  mwf: [1, 3, 5],
  mf: [1, 5],
  m: [1],
};

/** 한국 날짜(YYYY-MM-DD)가 월 · 수 · 금인가 — 날짜 글자를 UTC 로 읽어 시간대 영향 없음 */
export function isAirfareDay(today: string): boolean {
  return AIRFARE_DAYS.mwf.includes(weekdayOf(today));
}

/** 오늘 받을 공항 코드 — 오늘 요일이 등급에 든 도시만 · 이미 받은 공항은 뺌(순서 유지) */
export function airfareDue(today: string, fetchedToday: readonly string[]): string[] {
  const dow = weekdayOf(today);
  const done = new Set(fetchedToday);
  return AIRFARE_CITIES.filter((c) => AIRFARE_DAYS[c.days].includes(dow) && !done.has(c.airport)).map((c) => c.airport);
}
