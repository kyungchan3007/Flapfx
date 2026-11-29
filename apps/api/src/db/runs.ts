// 수집 실행 기록 (fetch_runs) — 수집하는 슬라이스들이 같이 쓰는 저장 도구
import { eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import { fetchRuns } from "./schema";

export type RunStatus = "ok" | "empty" | "error";
export type RunFinish = { source: string; status: RunStatus; rows: number; message: string | null; finishedAt: string };

/** 수집 저장소가 모두 가진 실행 기록 두 가지 — D1 구현은 runLog · 테스트는 메모리 */
export type RunLog = {
  startRun(source: string, startedAt: string): Promise<number>;
  finishRun(id: number, r: RunFinish): Promise<void>;
};

export function runLog(db: DrizzleD1Database): RunLog {
  return {
    async startRun(source: string, startedAt: string) {
      const [row] = await db.insert(fetchRuns).values({ source, startedAt, status: "running" }).returning({ id: fetchRuns.id });
      return row.id;
    },
    async finishRun(id: number, r: RunFinish) {
      await db.update(fetchRuns).set(r).where(eq(fetchRuns.id, id));
    },
  };
}
