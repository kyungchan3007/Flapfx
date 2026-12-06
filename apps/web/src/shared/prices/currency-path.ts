// 통화별 여행 물가 경로 (작업 0481 · #627) — 통화로 거른 목록을 빌드 때 페이지로 만듦 · 예전 /prices?currency= 대신
//   통화별 라우트 · 통화 상세 링크 · 사이트맵 · 워커(옛 주소 301)가 같이 씀
import { TRAVEL_COUNTRIES, countriesOf } from "@hav/shared/travel";

/** "/prices/currency/JPY" — 나라 페이지(/prices/JPN)와 겹치지 않게 currency 구간을 둠 */
export const currencyPricesPath = (code: string): string => `/prices/currency/${code}`;

/** 페이지를 만드는 통화 — 여행 나라 표에 쓰는 나라가 있는 통화 전부 (코드 순) */
export const travelCurrencies = (): string[] => [...new Set(Object.values(TRAVEL_COUNTRIES).flatMap((c) => (c.currency ? [c.currency] : [])))].sort();

/** 옛 주소 /prices?currency=<값> 의 새 위치 — 쓰는 나라가 있는 통화면 그 통화 페이지 · 아니면 전체 목록 */
export function legacyCurrencyTarget(raw: string): string {
  const code = raw.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) && countriesOf(code).length > 0 ? currencyPricesPath(code) : "/prices";
}
