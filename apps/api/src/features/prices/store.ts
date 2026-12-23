// D1 저장 · 읽기 — 물가 수준 · 기준 나라 대비 계산은 levels.ts
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { clearApiCacheOf } from "../../db/cache";
import { chunks } from "../../db/chunk";
import { runLog } from "../../db/runs";
import { imfPriceLevels, priceLevels } from "../../db/schema";
import type { PriceStore } from "./collect";
import type { LevelRow } from "./levels";

const COLUMNS = 5;

export function d1PriceStore(d1: D1Database): PriceStore {
  const db = drizzle(d1);
  return {
    ...runLog(db),
    async saveLevels(rows) {
      for (const part of chunks(rows, COLUMNS)) {
        await db
          .insert(priceLevels)
          .values(part)
          .onConflictDoUpdate({
            target: [priceLevels.country, priceLevels.year],
            set: { level: sql`excluded.level`, source: sql`excluded.source`, fetchedAt: sql`excluded.fetched_at` },
          });
      }
      if (rows.length > 0) await clearApiCacheOf(d1, "prices"); // 새 물가 → 저장해 둔 응답은 낡음
      return rows.length;
    },
    async saveImfLevels(rows) {
      for (const part of chunks(rows, COLUMNS)) {
        await db
          .insert(imfPriceLevels)
          .values(part)
          .onConflictDoUpdate({
            target: [imfPriceLevels.country, imfPriceLevels.year],
            set: { level: sql`excluded.level`, source: sql`excluded.source`, fetchedAt: sql`excluded.fetched_at` },
          });
      }
      if (rows.length > 0) await clearApiCacheOf(d1, "prices"); // 대만 줄이 물가 응답에 들어감 (작업 0537)
      return rows.length;
    },
  };
}

/** 모든 나라 · 연도 물가 수준 (표가 작음 · 응답은 읽기 캐시) */
export async function allLevels(d1: D1Database): Promise<LevelRow[]> {
  return drizzle(d1).select({ country: priceLevels.country, year: priceLevels.year, level: priceLevels.level, source: priceLevels.source }).from(priceLevels);
}

/** IMF 물가 수준 (대만 · 한국) */
export async function imfLevels(d1: D1Database): Promise<LevelRow[]> {
  return drizzle(d1).select({ country: imfPriceLevels.country, year: imfPriceLevels.year, level: imfPriceLevels.level, source: imfPriceLevels.source }).from(imfPriceLevels);
}
