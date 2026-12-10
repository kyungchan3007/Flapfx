// SerpApi google_flights_calendar — 요청 만들기 · 응답 변환 (작업 0234)
// 응답 안의 글은 데이터로만 쓴다 (AGENTS.md 7) — 필요한 칸(departure · return · price)만 꺼내고 나머지는 버림
import { isIsoDate } from "@hav/shared/date";
import { SourceError } from "../../../shared/collect/source-error";

export const SERPAPI_URL = "https://serpapi.com/search.json";

/** 도착지 20곳 (순서 고정) — 처음 8곳 · 동남아 8곳(작업 0437) · 4곳(작업 0533) · 홈 DESTINATIONS 와 따로 둠
 *  days: 수집 요일 등급(due.ts AIRFARE_DAYS · 파리 · 쿠알라룸푸르는 2단계까지 월요일만) · onScreen: false 면 달력 응답에서 뺌 */
export const AIRFARE_CITIES = [
  { id: "NRT", city: "도쿄", airport: "NRT", days: "mwf", onScreen: true },
  { id: "KIX", city: "오사카", airport: "KIX", days: "mwf", onScreen: true },
  { id: "BKK", city: "방콕", airport: "BKK", days: "mwf", onScreen: true },
  { id: "CDG", city: "파리", airport: "CDG", days: "m", onScreen: true },
  { id: "DAD", city: "다낭", airport: "DAD", days: "mwf", onScreen: true },
  { id: "SIN", city: "싱가포르", airport: "SIN", days: "mwf", onScreen: true },
  { id: "JFK", city: "뉴욕", airport: "JFK", days: "mwf", onScreen: true },
  { id: "LHR", city: "런던", airport: "LHR", days: "m", onScreen: true },
  { id: "CEB", city: "세부", airport: "CEB", days: "mwf", onScreen: true },
  { id: "DPS", city: "발리", airport: "DPS", days: "mf", onScreen: true },
  { id: "KUL", city: "쿠알라룸푸르", airport: "KUL", days: "m", onScreen: true },
  { id: "HKT", city: "푸껫", airport: "HKT", days: "m", onScreen: true },
  { id: "CNX", city: "치앙마이", airport: "CNX", days: "mf", onScreen: true },
  { id: "HAN", city: "하노이", airport: "HAN", days: "mwf", onScreen: true },
  { id: "SGN", city: "호찌민", airport: "SGN", days: "mwf", onScreen: true },
  { id: "CXR", city: "나트랑", airport: "CXR", days: "mwf", onScreen: true },
  { id: "FUK", city: "후쿠오카", airport: "FUK", days: "mwf", onScreen: false },
  { id: "HKG", city: "홍콩", airport: "HKG", days: "mwf", onScreen: false },
  { id: "TPE", city: "타이베이", airport: "TPE", days: "mwf", onScreen: false },
  { id: "PVG", city: "상하이", airport: "PVG", days: "mwf", onScreen: false },
] as const;

/** 인천 출발 · 공항 하나 · 기본 왕복(1주) · 한국 · 한국어 · 원화 */
export function calendarUrl(airport: string, key: string, today: string): URL {
  const u = new URL(SERPAPI_URL);
  u.searchParams.set("engine", "google_flights_calendar");
  u.searchParams.set("departure_id", "ICN");
  u.searchParams.set("arrival_id", airport);
  u.searchParams.set("outbound_date", today);
  u.searchParams.set("gl", "kr");
  u.searchParams.set("hl", "ko");
  u.searchParams.set("currency", "KRW");
  u.searchParams.set("api_key", key);
  return u;
}

export type CalendarDay = { depart: string; return: string; price: number };

/** 가격 없는 날 · 엉뚱한 줄은 버림 · 출발일 오름차순 · 같은 출발일은 먼저 온 것 하나
 *  실제 응답(2026-11-19 · 11-20 받아 봄): { prices: [{ outbound_date, return_date, price, low_price? }] } — 이 모양만 받음 */
export function parseCalendar(json: unknown): CalendarDay[] {
  const list = (json as { prices?: unknown } | null)?.prices;
  if (!Array.isArray(list)) throw new SourceError("serpapi", "shape", "응답 모양이 다름 (prices 배열 없음)");
  const byDepart = new Map<string, CalendarDay>();
  for (const raw of list) {
    const r = raw as { outbound_date?: unknown; return_date?: unknown; price?: unknown } | null;
    if (!r || typeof r !== "object") continue;
    const { outbound_date: departure, return_date: back, price } = r;
    if (typeof departure !== "string" || typeof back !== "string" || !isIsoDate(departure) || !isIsoDate(back)) continue;
    if (typeof price !== "number" || !Number.isInteger(price) || price <= 0) continue;
    if (!byDepart.has(departure)) byDepart.set(departure, { depart: departure, return: back, price });
  }
  return [...byDepart.values()].sort((a, b) => a.depart.localeCompare(b.depart));
}
