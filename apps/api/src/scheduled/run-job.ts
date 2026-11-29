// 예약 작업 하나 = 결과 로그 한 줄 — 작업이 던져도 오류 로그만 남기고 다음 작업은 그대로 (서로 번지지 않게)
//   로그는 Workers Logs 에서 검색 · 실패 시각 · 이유를 남김 (이슈 #128)
import { logError, logEvent } from "../shared/log";

export type JobLog = { level: "info" | "warn"; fields?: Record<string, unknown> };

/** 수집 결과 상태 → 로그 단계 (실패는 warn) */
export const levelOf = (r: { status: string }): JobLog["level"] => (r.status === "error" ? "warn" : "info");

/** 수집 결과의 기본 칸 */
export const resultFields = (r: { status: string; rows: number; message: string | null }) => ({ status: r.status, rows: r.rows, message: r.message });

/** work 가 null 을 주면 로그를 남기지 않음 (할 일이 없던 회차) */
export async function runJob(cron: string, events: { done: string; failed: string }, work: () => Promise<JobLog | null>): Promise<void> {
  try {
    const log = await work();
    if (log) logEvent(log.level, events.done, { cron, ...log.fields });
  } catch (e) {
    logError(events.failed, e, { cron });
  }
}
