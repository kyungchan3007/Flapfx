import type { AlertState, Decision } from "./decision";
import type { Viewport } from "./probe";

const source = (viewport: Viewport) => `monitor:${viewport}`;
const empty: AlertState = { incident: null, confirmed: false };

/** 기존 fetch_runs를 사용해 추가 스키마 없이 회차별 결과와 알림 상태를 보관한다. */
export function monitorStore(db: D1Database) {
  return {
    async latest(viewport: Viewport): Promise<AlertState> {
      const row = await db.prepare("select message from fetch_runs where source = ? and status != 'running' order by id desc limit 1")
        .bind(source(viewport)).first<{ message: string | null }>();
      if (!row?.message) return empty;
      try {
        const value: unknown = JSON.parse(row.message);
        if (typeof value !== "object" || value === null || !("state" in value)) return empty;
        const state = value.state;
        if (typeof state !== "object" || state === null || !("incident" in state) || !("confirmed" in state)) return empty;
        const incident = state.incident;
        const allowed = ["unreachable", "http-error", "blank-screen", "missing-content", "stale-data"];
        if (incident !== null && (typeof incident !== "string" || !allowed.includes(incident))) return empty;
        if (typeof state.confirmed !== "boolean") return empty;
        return { incident, confirmed: state.confirmed } as AlertState;
      } catch {
        return empty;
      }
    },
    async record(viewport: Viewport, at: string, decision: Decision, state: AlertState, browserMs: number | null): Promise<void> {
      const message = JSON.stringify({ detail: decision.detail, state, browserMs });
      await db.prepare("insert into fetch_runs (source, started_at, finished_at, status, rows, message) values (?, ?, ?, ?, 0, ?)")
        .bind(source(viewport), at, at, decision.incident ? "error" : "ok", message).run();
    },
  };
}
