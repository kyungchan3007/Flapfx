// 어드민 접속 기록 규칙 (작업 0326) — 토큰 이름별 처음 · 마지막 시각만 (IP · 기기 · 경로는 받지도 저장하지도 않음) · 저장은 store.ts
import type { AdminVisits } from "@hav/shared/admin-visits";

const OWNER = "owner";
/** 영문 소문자로 시작 · 소문자 · 숫자 · 하이픈 · 점 · 밑줄 64자 이하 */
const NAME = /^[a-z0-9][a-z0-9._-]{0,63}$/;

export type VisitRow = { name: string; first_at: string; last_at: string };

export const validVisitName = (name: string): boolean => NAME.test(name);

/** owner · 모양이 틀린 이름은 기록하지 않음 */
export const shouldRecordVisit = (name: string): boolean => name !== OWNER && validVisitName(name);

/** owner 는 뺌 · 마지막 접속이 최근인 이름부터 */
export function adminVisitsReport(rows: VisitRow[]): AdminVisits {
  const visits = rows
    .filter((r) => r.name !== OWNER)
    .sort((a, b) => (a.last_at < b.last_at ? 1 : a.last_at > b.last_at ? -1 : 0))
    .map((r) => ({ name: r.name, firstAt: r.first_at, lastAt: r.last_at }));
  return { visits };
}
