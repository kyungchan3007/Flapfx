// 기준 나라 대비 물가 (순수 함수) — TRV-03: 연도를 같이 돌려줌
import type { PriceLevels } from "@hav/shared/prices";
import { isPlausibleLevel } from "./sources/worldbank";

export type LevelRow = { country: string; year: number; level: number; source: string };

/**
 * 나라마다 기준 나라와 **같은 연도**에 둘 다 있는 가장 최근 값 · relative 1.2 = 기준 나라보다 20% 비쌈
 * 이미 저장된 이상한 값도 읽을 때 뺌 (isPlausibleLevel)
 */
export function relativeLevels(base: string, rows: LevelRow[]): PriceLevels {
  const baseByYear = new Map(rows.filter((r) => r.country === base).map((r) => [r.year, r.level]));
  const latest = new Map<string, PriceLevels["rows"][number]>();
  for (const r of rows) {
    const b = baseByYear.get(r.year);
    if (!b || !isPlausibleLevel(r.level)) continue;
    const cur = latest.get(r.country);
    if (cur && cur.year >= r.year) continue;
    latest.set(r.country, { country: r.country, year: r.year, level: r.level, relative: Math.round((r.level / b) * 1000) / 1000, source: r.source });
  }
  return { base, rows: [...latest.values()].sort((a, b) => a.country.localeCompare(b.country)) };
}

/**
 * 물가 응답 (작업 0537) — 세계은행 줄 + 기준이 한국이면 대만 IMF 한 줄 · 세계은행에 대만이 생기면 세계은행 값만 · 나라 코드 순
 */
export function priceLevelsOf(base: string, rows: LevelRow[], imfRows: LevelRow[]): PriceLevels {
  const world = relativeLevels(base, rows);
  const taiwan = base === "KOR" && !world.rows.some((r) => r.country === "TWN") ? imfRelative(imfRows) : null;
  return taiwan ? { base, rows: [...world.rows, taiwan].sort((a, b) => a.country.localeCompare(b.country)) } : world;
}

/** 대만 한국 대비 (작업 0534) — IMF 줄만 넘김: 같은 연도 IMF 한국 값으로 나눔 (세계은행 값과 섞지 않음) · 없으면 null */
export const imfRelative = (rows: LevelRow[]): PriceLevels["rows"][number] | null =>
  relativeLevels("KOR", rows).rows.find((r) => r.country === "TWN") ?? null;
