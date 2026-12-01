// D1 저장 · 읽기 — 어드민 접속 기록 (admin_visits · 작업 0326) · 무엇을 기록할지는 visits.ts
import { shouldRecordVisit, type VisitRow } from "./visits";

/** 이름이 처음이면 first_at = last_at = 지금 · 있으면 last_at 만 갱신 — 값은 바인딩 · 기록하지 않는 이름(owner · 모양이 틀림)은 쓰지 않고 false */
export async function recordVisit(db: D1Database, name: string, nowIso: string): Promise<boolean> {
  if (!shouldRecordVisit(name)) return false;
  await db
    .prepare("INSERT INTO admin_visits (name, first_at, last_at) VALUES (?1, ?2, ?2) ON CONFLICT(name) DO UPDATE SET last_at = excluded.last_at")
    .bind(name, nowIso)
    .run();
  return true;
}

export async function readVisits(db: D1Database): Promise<VisitRow[]> {
  const res = await db.prepare("SELECT name, first_at, last_at FROM admin_visits ORDER BY last_at DESC LIMIT 500").all<VisitRow>();
  return res.results ?? [];
}
