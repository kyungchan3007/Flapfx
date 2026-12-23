// D1 저장 · 읽기 — 항공권 출발일 달력 (airfare_calendar · 작업 0234)
//   받은 묶음은 지우지 않고 쌓음(나중 누적 신호용) · 읽을 때는 도시별 가장 최근 묶음 하나만 · 응답 모양은 calendar.ts
import { drizzle } from "drizzle-orm/d1";
import { clearApiCacheOf } from "../../db/cache";
import { chunks } from "../../db/chunk";
import { runLog } from "../../db/runs";
import type { CalendarRow } from "./calendar";
import type { AirfareRow, AirfareStore } from "./collect";
import { AIRFARE_CITIES } from "./sources/serpapi";

const COLUMNS = 6;

export function d1AirfareStore(d1: D1Database): AirfareStore {
  const db = drizzle(d1);
  return {
    ...runLog(db),
    async saveDays(rows: AirfareRow[]) {
      for (const part of chunks(rows, COLUMNS)) {
        const sql =
          `insert into airfare_calendar (airport, fetched_on, depart, return_date, price, fetched_at) values ${part.map(() => "(?, ?, ?, ?, ?, ?)").join(", ")} ` +
          "on conflict (airport, fetched_on, depart) do update set return_date = excluded.return_date, price = excluded.price, fetched_at = excluded.fetched_at";
        await d1.prepare(sql).bind(...part.flatMap((r) => [r.airport, r.fetchedOn, r.depart, r.returnDate, r.price, r.fetchedAt])).run();
      }
      if (rows.length > 0) await clearApiCacheOf(d1, "airfare"); // 새 자료 → 저장해 둔 응답은 낡음
      return rows.length;
    },
    async fetchedToday(fetchedOn: string) {
      const { results } = await d1.prepare("select distinct airport from airfare_calendar where fetched_on = ?").bind(fetchedOn).all<{ airport: string }>();
      return results.map((r) => r.airport);
    },
  };
}

/** 도시별 가장 최근 묶음의 줄. 공항 목록마다 최신 날짜를 기본 키로 찾아 그 묶음만 읽음 (D1 읽기 한도) */
export async function latestCalendarRows(d1: D1Database): Promise<CalendarRow[]> {
  const airports = AIRFARE_CITIES.map((c) => c.airport);
  const sql =
    `with ap(airport) as (values ${airports.map(() => "(?)").join(", ")}), ` +
    "latest as (select ap.airport, (select max(fetched_on) from airfare_calendar b where b.airport = ap.airport) f from ap) " +
    "select a.airport, a.fetched_on, a.depart, a.return_date, a.price from latest " +
    "join airfare_calendar a on a.airport = latest.airport and a.fetched_on = latest.f order by a.airport, a.depart";
  const { results } = await d1.prepare(sql).bind(...airports).all<CalendarRow>();
  return results;
}
