// D1 저장 · 읽기 — 물가 수준 · 기준 나라 대비 계산은 levels.ts
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { clearApiCache } from "../../db/cache";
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
      if (rows.length > 0) await clearApiCache(d1); // 새 물가 → 저장해 둔 응답은 낡음
      return rows.length;
    },
    // 읽는 응답이 아직 없어 응답 캐시는 비우지 않음 (작업 0534)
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
      return rows.length;
    },
  };
}

/** 모든 나라 · 연도 물가 수준 (표가 작음 · 응답은 읽기 캐시) */
export async function allLevels(d1: D1Database): Promise<LevelRow[]> {
  return drizzle(d1).select({ country: priceLevels.country, year: priceLevels.year, level: priceLevels.level, source: priceLevels.source }).from(priceLevels);
}
