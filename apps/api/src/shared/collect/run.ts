// 수집 한 번 = 실행 기록(fetch_runs) 한 줄 — 열고 · 일하고 · 닫음
//   일이 던지면 error 로 바꿈(수집은 던지지 않음 · 다른 수집에 번지지 않게) · 기록 열기가 실패하면 일은 하지 않고 error
//   기록 닫기 실패는 결과를 바꾸지 않음
//   fx(collectDay) · prices 는 기록 실패를 그대로 던지는 예전 동작이라 이 도구를 쓰지 않음 (작업 0404 sdd)
import type { RunLog, RunStatus } from "../../db/runs";

export type RunOutcome = { status: RunStatus; rows: number; message: string | null };

export async function withRun<R extends RunOutcome>(store: RunLog, source: string, now: () => Date, work: () => Promise<R>, onError: (e: unknown) => R): Promise<R> {
  let runId: number;
  try {
    runId = await store.startRun(source, now().toISOString());
  } catch (e) {
    return onError(e);
  }
  let result: R;
  try {
    result = await work();
  } catch (e) {
    result = onError(e);
  }
  try {
    await store.finishRun(runId, { source, status: result.status, rows: result.rows, message: result.message, finishedAt: now().toISOString() });
  } catch {
    /* 실행 기록 실패는 결과를 바꾸지 않음 */
  }
  return result;
}
