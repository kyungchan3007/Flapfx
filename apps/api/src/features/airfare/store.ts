// D1 저장 · 읽기 — 항공권 출발일 달력 (airfare_calendar · 작업 0234)
//   받은 묶음은 지우지 않고 쌓음(나중 누적 신호용) · 읽을 때는 도시별 가장 최근 묶음 하나만 · 응답 모양은 calendar.ts
import { drizzle } from "drizzle-orm/d1";
import { clearApiCache } from "../../db/cache";
import { chunks } from "../../db/chunk";
import { runLog } from "../../db/runs";
import type { CalendarRow } from "./calendar";
import type { AirfareRow, AirfareStore } from "./collect";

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
      if (rows.length > 0) await clearApiCache(d1); // 새 자료 → 저장해 둔 응답은 낡음
      return rows.length;
    },
    async fetchedToday(fetchedOn: string) {
      const { results } = await d1.prepare("select distinct airport from airfare_calendar where fetched_on = ?").bind(fetchedOn).all<{ airport: string }>();
      return results.map((r) => r.airport);
    },
  };
}

/** 도시별 가장 최근 묶음의 줄 — 전체 묶음을 읽지 않음 (D1 읽기 한도) */
export async function latestCalendarRows(d1: D1Database): Promise<CalendarRow[]> {
  const { results } = await d1
    .prepare(
      "select airport, fetched_on, depart, return_date, price from airfare_calendar " +
        "where (airport, fetched_on) in (select airport, max(fetched_on) from airfare_calendar group by airport) order by airport, depart",
    )
    .all<CalendarRow>();
  return results;
}
