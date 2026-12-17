// 작업 0603 — 환율 신호 쿼리가 표 전체를 훑지 않기 (테스트 먼저 · 구현 전에는 실행 계획 테스트 FAIL 이 정상)
//   node:sqlite(메모리 DB · D1 과 같은 SQLite 문법)에 마이그레이션 0000 의 fx_rates 표 + 0004 색인을 만들고 실제 SQL 을 돌림
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { allSignalRates, currencySignalRates } from "./store";

const MIGRATIONS = join(dirname(fileURLToPath(import.meta.url)), "../../../drizzle/migrations");
const FX_TABLE = readFileSync(join(MIGRATIONS, "0000_fat_wonder_man.sql"), "utf8").match(/CREATE TABLE `fx_rates` \([\s\S]*?\n\);/)?.[0] ?? "";
const FX_INDEX = readFileSync(join(MIGRATIONS, "0004_fx_currency_date_index.sql"), "utf8");
/** 고치기 전 쿼리 — 결과가 같은지 견주는 기준 (since 는 고정 시각 2026-12-16 기준 120일 전) */
const OLD_SQL = "select * from fx_rates where date >= ? order by currency, date";
const SINCE = "2026-08-18";

type Call = { sql: string; binds: SQLInputValue[] };
function sqliteD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(FX_TABLE);
  db.exec(FX_INDEX);
  const calls: Call[] = [];
  const stmt = (sql: string, binds: SQLInputValue[]): unknown => ({
    bind: (...b: SQLInputValue[]) => stmt(sql, b),
    // drizzle d1 은 select 에 raw(배열 행) 를 씀
    raw: async () => {
      calls.push({ sql, binds });
      const s = db.prepare(sql);
      s.setReturnArrays(true);
      return s.all(...binds);
    },
    all: async () => {
      calls.push({ sql, binds });
      return { success: true, results: db.prepare(sql).all(...binds).map((r) => ({ ...r })), meta: {} };
    },
  });
  const d1 = { prepare: (sql: string) => stmt(sql, []) } as unknown as D1Database;
  const insert = db.prepare("insert into fx_rates (date, currency, unit, base_rate, source, fetched_at) values (?, ?, ?, ?, 'test', '2026-12-16T03:00:00.000Z')");
  const add = (date: string, currency: string, rate: number, unit = 1) => insert.run(date, currency, unit, rate);
  const plan = (sql: string, binds: SQLInputValue[]) => db.prepare(`explain query plan ${sql}`).all(...binds).map((r) => String(r.detail));
  const oldRows = () => db.prepare(OLD_SQL).all(SINCE).map((r) => ({ ...r }));
  return { d1, calls, add, plan, oldRows };
}

/** 여러 통화 · 기간 밖 옛 날짜 · 경계 날짜(2026-08-17 밖 · 08-18 안)가 섞인 표 */
function mixed() {
  const t = sqliteD1();
  t.add("2026-12-16", "USD", 1480);
  t.add("2026-12-15", "USD", 1470);
  t.add("2026-08-18", "USD", 1390); // 경계 — 기간 안
  t.add("2026-08-17", "USD", 1380); // 하루 밖
  t.add("2025-10-01", "USD", 1300); // 한참 옛날
  t.add("2026-12-16", "JPY", 9.4, 100);
  t.add("2026-12-14", "JPY", 9.3, 100);
  t.add("2026-08-18", "JPY", 9.1, 100);
  t.add("2025-01-02", "JPY", 8.0, 100);
  t.add("2026-12-16", "EUR", 1700);
  t.add("2026-09-01", "EUR", 1650);
  t.add("2026-06-01", "EUR", 1600);
  t.add("2024-05-05", "CNY", 190); // 기간 안 줄 없는 통화
  return t;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-16T03:00:00.000Z"));
});
afterEach(() => vi.useRealTimers());

describe("allSignalRates — 신호 기간 줄만 · 표 전체 훑기 없음 (작업 0603)", () => {
  it("기간 안 줄만 · 통화 · 날짜 오름차순 · 경계 날짜 포함", async () => {
    const rows = await allSignalRates(mixed().d1);
    expect(rows.map((r) => [r.currency, r.date])).toEqual([
      ["EUR", "2026-09-01"],
      ["EUR", "2026-12-16"],
      ["JPY", "2026-08-18"],
      ["JPY", "2026-12-14"],
      ["JPY", "2026-12-16"],
      ["USD", "2026-08-18"],
      ["USD", "2026-12-15"],
      ["USD", "2026-12-16"],
    ]);
  });

  it("옛 쿼리와 줄 수 · 순서 · 값이 같음", async () => {
    const t = mixed();
    const next = await allSignalRates(t.d1);
    const old = t.oldRows();
    expect(next).toHaveLength(old.length);
    expect(next.map((r) => ({ date: r.date, currency: r.currency, unit: r.unit, baseRate: r.baseRate }))).toEqual(
      old.map((r) => ({ date: r.date, currency: r.currency, unit: r.unit, baseRate: r.base_rate })),
    );
  });

  it("빈 표 · 기간 안 줄이 없으면 빈 결과", async () => {
    expect(await allSignalRates(sqliteD1().d1)).toEqual([]);
    const t = sqliteD1();
    t.add("2025-10-01", "USD", 1300);
    expect(await allSignalRates(t.d1)).toEqual([]);
  });

  it("실행 계획에 fx_rates 전체 훑기(SCAN fx_rates) 없음", async () => {
    const t = mixed();
    await allSignalRates(t.d1);
    expect(t.calls).toHaveLength(1);
    const [q] = t.calls;
    const scans = (lines: string[]) => lines.filter((l) => /^SCAN fx_rates\b/.test(l));
    expect(scans(t.plan(OLD_SQL, [SINCE])), "옛 쿼리는 훑기로 잡혀야 검사가 유효").not.toEqual([]);
    const lines = t.plan(q.sql, q.binds);
    expect(scans(lines), lines.join("\n")).toEqual([]);
    expect(lines.some((l) => /^SEARCH fx_rates\b/.test(l))).toBe(true);
  });
});

describe("currencySignalRates — 그대로 (작업 0603)", () => {
  it("한 통화의 기간 안 줄만 · 날짜 내림차순", async () => {
    const rows = await currencySignalRates(mixed().d1, "USD");
    expect(rows.map((r) => [r.date, r.baseRate, r.unit])).toEqual([
      ["2026-12-16", 1480, 1],
      ["2026-12-15", 1470, 1],
      ["2026-08-18", 1390, 1],
    ]);
  });

  it("실행 계획은 통화 · 날짜로 찾음(SEARCH) · 훑기 없음", async () => {
    const t = mixed();
    await currencySignalRates(t.d1, "USD");
    const [q] = t.calls;
    const lines = t.plan(q.sql, q.binds);
    expect(lines.some((l) => /^SEARCH fx_rates\b/.test(l))).toBe(true);
    expect(lines.filter((l) => /^SCAN fx_rates\b/.test(l))).toEqual([]);
  });
});
