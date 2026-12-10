// 물가 수준 수집 — 연 단위 자료라 월 1회면 충분 (최근 5년치를 매번 다시 받아 덮어씀: 세계은행이 과거 값을 고치기도 함)
//   IMF(대만 · 한국)는 따로 받고 따로 저장 · 실행 기록도 따로 — 한쪽이 실패해도 다른 쪽은 받음 (작업 0534)
import type { RunLog } from "../../db/runs";
import { fetchImfLevels } from "./sources/imf";
import { type PriceLevelRow, fetchPriceLevels } from "./sources/worldbank";

export interface PriceStore extends RunLog {
  saveLevels(rows: PriceLevelRow[]): Promise<number>;
  saveImfLevels(rows: PriceLevelRow[]): Promise<number>;
}

export async function collectPriceLevels(
  store: PriceStore,
  opts: { fetcher?: typeof fetch; now?: () => Date; years?: number } = {},
) {
  const now = opts.now ?? (() => new Date());
  const to = now().getUTCFullYear();
  const from = to - (opts.years ?? 5);

  /** 실행 기록 하나 — 받기 · 저장 실패는 기록에 남기고 던지지 않음 */
  const logged = async (source: string, load: () => Promise<PriceLevelRow[]>, save: (rows: PriceLevelRow[]) => Promise<number>) => {
    const runId = await store.startRun(source, now().toISOString());
    const finish = async (status: "ok" | "empty" | "error", rows: number, message: string | null) => {
      await store.finishRun(runId, { source, status, rows, message, finishedAt: now().toISOString() });
      return { status, rows, message };
    };
    try {
      const rows = await load();
      if (rows.length === 0) return finish("empty", 0, null);
      return finish("ok", await save(rows), null);
    } catch (e) {
      return finish("error", 0, e instanceof Error ? e.message : String(e));
    }
  };

  const result = await logged("worldbank", () => fetchPriceLevels({ from, to }, opts.fetcher, now), (rows) => store.saveLevels(rows));
  try {
    await logged("imf", () => fetchImfLevels({ from, to }, opts.fetcher, now), (rows) => store.saveImfLevels(rows));
  } catch (e) {
    console.error("IMF 실행 기록을 남기지 못함", e); // 세계은행 결과는 그대로 돌려줌
  }
  return { ...result, years: { from, to } };
}
