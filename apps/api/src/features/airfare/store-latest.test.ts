// 작업 0599 — 도시별 최신 묶음만 읽기 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   node:sqlite(메모리 DB · D1 과 같은 SQLite 문법)에 마이그레이션 0011 표를 만들고 latestCalendarRows 의 실제 SQL 을 돌림
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { AirfareCalendar } from "@hav/shared/airfare";
import { describe, expect, it } from "vitest";
import { type CalendarRow, calendarOf } from "./calendar";
import { AIRFARE_CITIES } from "./sources/serpapi";
import { latestCalendarRows } from "./store";

const SCHEMA = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../../drizzle/migrations/0011_airfare_calendar.sql"), "utf8");
/** 고치기 전 쿼리 — 응답이 같은지 견주는 기준 */
const OLD_SQL =
  "select airport, fetched_on, depart, return_date, price from airfare_calendar " +
  "where (airport, fetched_on) in (select airport, max(fetched_on) from airfare_calendar group by airport) order by airport, depart";
const AIRPORTS: string[] = AIRFARE_CITIES.map((c) => c.airport);

type Call = { sql: string; binds: SQLInputValue[] };
function sqliteD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA);
  const calls: Call[] = [];
  const stmt = (sql: string, binds: SQLInputValue[]): unknown => ({
    bind: (...b: SQLInputValue[]) => stmt(sql, b),
    all: async () => {
      calls.push({ sql, binds });
      return { success: true, results: db.prepare(sql).all(...binds).map((r) => ({ ...r })), meta: {} };
    },
  });
  const d1 = { prepare: (sql: string) => stmt(sql, []) } as unknown as D1Database;
  const insert = db.prepare("insert into airfare_calendar (airport, fetched_on, depart, return_date, price, fetched_at) values (?, ?, ?, '2026-12-30', ?, '2026-12-16T03:00:00.000Z')");
  const add = (airport: string, fetchedOn: string, depart: string, price: number) => insert.run(airport, fetchedOn, depart, price);
  const plan = (sql: string, binds: SQLInputValue[]) => db.prepare(`explain query plan ${sql}`).all(...binds).map((r) => String(r.detail));
  const oldRows = () => db.prepare(OLD_SQL).all().map((r) => ({ ...r }) as CalendarRow);
  return { d1, calls, add, plan, oldRows };
}

/** 옛 묶음 · 목록 밖 공항(CDG · KUL) · 도시마다 다른 최신 날짜 · 받은 적 없는 도시가 섞인 표 */
function mixed() {
  const t = sqliteD1();
  t.add("NRT", "2026-12-14", "2026-12-20", 100);
  t.add("NRT", "2026-12-14", "2026-12-23", 101); // 최신 묶음에 없는 출발일 — 옛 줄이 섞이면 안 됨
  t.add("NRT", "2026-12-16", "2026-12-21", 201);
  t.add("NRT", "2026-12-16", "2026-12-20", 200);
  t.add("KIX", "2026-12-07", "2026-12-20", 300);
  t.add("KIX", "2026-12-14", "2026-12-20", 310);
  t.add("LHR", "2026-11-30", "2026-12-20", 900); // 오래전이어도 그 도시의 최신 묶음
  t.add("CDG", "2026-12-16", "2026-12-20", 1);
  t.add("KUL", "2026-12-01", "2026-12-20", 2);
  return t;
}

describe("latestCalendarRows — 공항 목록에서 출발하는 쿼리 (작업 0599)", () => {
  it("공항 코드는 AIRFARE_CITIES 순서대로 바인딩 · SQL 문자열에 직접 넣지 않음 · 바인딩 100개 이하", async () => {
    const t = mixed();
    await latestCalendarRows(t.d1);
    expect(t.calls).toHaveLength(1);
    const [q] = t.calls;
    expect(q.binds).toEqual(AIRPORTS);
    expect(q.binds.length).toBeLessThanOrEqual(100);
    for (const code of AIRPORTS) expect(q.sql).not.toMatch(new RegExp(`\\b${code}\\b`));
  });

  it("목록 공항의 최신 묶음 줄만 · 공항 · 출발일 순 (옛 묶음 · CDG · KUL 없음)", async () => {
    const rows = await latestCalendarRows(mixed().d1);
    expect(rows.map((r) => [r.airport, r.fetched_on, r.depart, r.price])).toEqual([
      ["KIX", "2026-12-14", "2026-12-20", 310],
      ["LHR", "2026-11-30", "2026-12-20", 900],
      ["NRT", "2026-12-16", "2026-12-20", 200],
      ["NRT", "2026-12-16", "2026-12-21", 201],
    ]);
    expect(rows[0]).toHaveProperty("return_date", "2026-12-30");
  });

  it("calendarOf 응답이 옛 쿼리 결과와 같음", async () => {
    const t = mixed();
    const next = calendarOf(await latestCalendarRows(t.d1));
    expect(next).toEqual(calendarOf(t.oldRows()));
    expect(AirfareCalendar.safeParse(next).success).toBe(true);
    expect(next.cities.map((c) => c.airport)).toEqual(["NRT", "KIX", "LHR"]);
    expect(next.fetchedOn).toBe("2026-12-16");
  });

  it("모든 공항에 자료가 있어도 도시마다 최신 묶음 하나씩 · 빈 표면 빈 결과", async () => {
    const t = sqliteD1();
    expect(await latestCalendarRows(t.d1)).toEqual([]);
    for (const airport of AIRPORTS) {
      t.add(airport, "2026-12-14", "2026-12-20", 1);
      t.add(airport, "2026-12-16", "2026-12-20", 2);
    }
    const rows = await latestCalendarRows(t.d1);
    expect(rows).toHaveLength(AIRPORTS.length);
    expect(rows.every((r) => r.fetched_on === "2026-12-16" && r.price === 2)).toBe(true);
    expect(calendarOf(rows)).toEqual(calendarOf(t.oldRows()));
  });

  it("실행 계획에 airfare_calendar 전체 훑기 없음", async () => {
    const t = mixed();
    await latestCalendarRows(t.d1);
    const [q] = t.calls;
    // 공항 목록(ap) 훑기는 괜찮음 — 표 자체(이름 · 별칭 a · b)의 SCAN 만 봄
    const scans = (lines: string[]) => lines.filter((l) => /^SCAN (airfare_calendar|a|b)\b/.test(l));
    expect(scans(t.plan(OLD_SQL, []))).not.toEqual([]); // 검사가 옛 쿼리를 잡는지 확인
    const lines = t.plan(q.sql, q.binds);
    expect(lines.some((l) => /^SEARCH /.test(l))).toBe(true);
    expect(scans(lines), lines.join("\n")).toEqual([]);
  });
});
