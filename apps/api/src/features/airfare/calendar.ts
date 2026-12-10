// 저장된 줄 → 항공권 달력 응답 (순수 함수 · 작업 0234)
//   도시 순서 · 이름은 AIRFARE_CITIES · 받은 적 없는 도시 · 모르는 공항 줄은 버림 (숫자를 만들지 않음) · onScreen 이 false 인 도시는 뺌(작업 0533)
import type { AirfareCalendar } from "@hav/shared/airfare";
import { AIRFARE_CITIES } from "./sources/serpapi";

export type CalendarRow = { airport: string; fetched_on: string; depart: string; return_date: string; price: number };

/** 도시별 가장 최근 묶음(store 가 그것만 읽음) → 응답 · 자료가 없으면 { fetchedOn: null, cities: [] } */
export function calendarOf(rows: CalendarRow[]): AirfareCalendar {
  const cities: AirfareCalendar["cities"] = [];
  for (const meta of AIRFARE_CITIES) {
    const mine = rows.filter((r) => r.airport === meta.airport);
    if (!meta.onScreen || mine.length === 0) continue;
    cities.push({
      id: meta.id,
      city: meta.city,
      airport: meta.airport,
      fetchedOn: mine[0].fetched_on,
      days: mine.map((r) => ({ depart: r.depart, return: r.return_date, price: r.price })).sort((a, b) => a.depart.localeCompare(b.depart)),
    });
  }
  const fetchedOn = cities.reduce<string | null>((m, c) => (m === null || c.fetchedOn > m ? c.fetchedOn : m), null);
  return { fetchedOn, cities };
}
