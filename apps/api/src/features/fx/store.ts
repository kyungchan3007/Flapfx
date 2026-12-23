// D1 저장 — collect.ts 의 RateStore 구현
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { clearApiCacheOf } from "../../db/cache";
import { chunks } from "../../db/chunk";
import { runLog } from "../../db/runs";
import { ECOS_CURRENCIES, OFFICIAL_RATE_SOURCES } from "@hav/shared/currency";
import { fxRates } from "../../db/schema";
import type { RateStore } from "./collect/collect";
import type { RateRow } from "./sources/rate";

const COLUMNS = 8;

export function d1RateStore(d1: D1Database): RateStore {
  const db = drizzle(d1);
  return {
    ...runLog(db),
    async saveRates(rows: RateRow[]) {
      // 출처별로 나눠 저장 — 공식(koreaexim · ecos)은 덮어쓰고 예비(frankfurter)는 언제나 있는 줄을 건드리지 않음 (섞인 묶음에서도 · FX-05)
      const official = rows.filter((r) => OFFICIAL_RATE_SOURCES.includes(r.source));
      const fallback = rows.filter((r) => !OFFICIAL_RATE_SOURCES.includes(r.source));
      for (const part of chunks(official, COLUMNS)) {
        await db
          .insert(fxRates)
          .values(part)
          .onConflictDoUpdate({
            target: [fxRates.date, fxRates.currency],
            set: {
              unit: sql`excluded.unit`,
              baseRate: sql`excluded.base_rate`,
              ttb: sql`excluded.ttb`,
              tts: sql`excluded.tts`,
              source: sql`excluded.source`,
              fetchedAt: sql`excluded.fetched_at`,
            },
          });
      }
      for (const part of chunks(fallback, COLUMNS)) await db.insert(fxRates).values(part).onConflictDoNothing();
      if (rows.length > 0) await clearApiCacheOf(d1, "fx"); // 새 환율 → 저장해 둔 응답은 낡음
      return rows.length;
    },
    async officialCurrencies(source) {
      // 최근 30일 — 기본 키 앞부분(날짜)으로 그 기간만 읽음 (예비로 넘어간 날에만 부름)
      const since = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);
      const rows = await db.selectDistinct({ currency: fxRates.currency }).from(fxRates).where(and(gte(fxRates.date, since), eq(fxRates.source, source)));
      return rows.map((r) => r.currency);
    },
  };
}

/**
 * 그 날짜에 그 출처 값이 있는지 — 출처마다 따로 판정 (작업 0121 · 0526) · 기본 키 앞부분(날짜)이라 그 날짜 줄만 읽음
 * ecos 는 세 통화가 모두 있어야 "있음" — 일부만 받은 날은 다시 받음 (기본 키가 (날짜, 통화)라 줄 수 = 통화 수)
 */
export async function hasSourceRates(d1: D1Database, date: string, source: RateRow["source"]): Promise<boolean> {
  if (source === "ecos") {
    const r = await d1.prepare("select count(*) as n from fx_rates where date = ? and source = 'ecos'").bind(date).first<{ n: number }>();
    return (r?.n ?? 0) >= ECOS_CURRENCIES.length;
  }
  return (await d1.prepare("select 1 as x from fx_rates where date = ? and source = ? limit 1").bind(date, source).first()) !== null;
}

/** 그 날짜에 예비 값으로 남은 통화 — 어느 공식 출처로 다시 받을지 정함 (작업 0526 · 한 날짜 25줄 이하) */
export async function fallbackCurrencies(d1: D1Database, date: string): Promise<string[]> {
  const { results } = await d1.prepare("select currency from fx_rates where date = ? and source = 'frankfurter'").bind(date).all<{ currency: string }>();
  return results.map((r) => r.currency);
}

/** 지난 14일 중 예비 값이 남은 가장 최근 날 · 없으면 null — 공휴일처럼 복구되지 않는 날이 더 앞날을 막지 않게 최근부터 (작업 0121) */
export async function fallbackDate(d1: D1Database, today: string): Promise<string | null> {
  const since = new Date(Date.parse(`${today}T00:00:00Z`) - 14 * 86400_000).toISOString().slice(0, 10);
  const r = await d1.prepare("select max(date) as d from fx_rates where date >= ? and date < ? and source = 'frankfurter'").bind(since, today).first<{ d: string | null }>();
  return r?.d ?? null;
}

/** 마지막 환율 수집 시작 시각 — 오늘 값 메우기가 20분에 한 번까지만 돌게 (작업 0106) */
export async function lastFxRunAt(d1: D1Database): Promise<string | null> {
  const r = await d1.prepare("select started_at as at from fetch_runs where source like 'koreaexim%' or source like 'ecos-fx%' order by id desc limit 1").first<{ at: string }>();
  return r?.at ?? null;
}

/** 가장 최근 기준일의 모든 통화 */
export async function latestRates(d1: D1Database) {
  const db = drizzle(d1);
  const [last] = await db.select({ date: fxRates.date }).from(fxRates).orderBy(desc(fxRates.date)).limit(1);
  if (!last) return { date: null, rates: [] };
  const rates = await db.select().from(fxRates).where(eq(fxRates.date, last.date)).orderBy(fxRates.currency);
  return { date: last.date, rates };
}

/** 모든 통화의 기준일 이후 값 — 기본 키(날짜, 통화) 앞부분으로 그 기간만 읽음 (작업 0096) */
export async function ratesSince(d1: D1Database, since: string) {
  const db = drizzle(d1);
  return db.select({ currency: fxRates.currency, date: fxRates.date, baseRate: fxRates.baseRate, unit: fxRates.unit }).from(fxRates).where(gte(fxRates.date, since));
}

/** 한 통화의 기준일 이후 값 (오래된 것부터) */
export async function rateHistory(d1: D1Database, currency: string, since: string) {
  const db = drizzle(d1);
  return db
    .select({ date: fxRates.date, unit: fxRates.unit, baseRate: fxRates.baseRate, ttb: fxRates.ttb, tts: fxRates.tts, source: fxRates.source })
    .from(fxRates)
    .where(and(eq(fxRates.currency, currency), gte(fxRates.date, since)))
    .orderBy(fxRates.date);
}
