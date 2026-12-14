// GA4 페이지별 머무름 (작업 0349) — Data API 응답 → 페이지별 행 → 저장 SQL · GitHub Actions 가 scripts/ga4-sync.ts 로 부름
//   설치 없이 node 로 바로 도는 스크립트가 가져오는 파일이라 패키지 이름(@hav/*) 가져오기가 없음 (report.ts 와 같음)
//   받은 값만 · 못 받은 값은 지어내지 않고 행을 버림 · 경로는 외부 데이터 — 제어 문자 제거 · 길이 제한 · SQL 이스케이프
//   저장: 새 표 없이 team_snapshots 두 키 — ga4-page-engagement(매일 덮어씀) · ga4-page-engagement-baseline(INSERT OR IGNORE · 처음 한 번만) · 읽기는 ../snapshots.ts
//   지표 정의(GA4): engagementRate = 참여한 세션 ÷ 세션 · bounceRate = 1 − engagementRate · screenPageViewsPerSession = 페이지뷰 ÷ 세션
import { SNAPSHOT_KEYS } from "../../../db/snapshot-keys.ts";
import { compareText } from "../../../shared/plain/guards.ts";
import { snapshotRowSql } from "../../../shared/plain/sql.ts";
import type { EngagementRow, PageEngagementData } from "../snapshots.ts";
import { cellsOf, countOf, textOf } from "./report.ts";

const TOP = 20;

/** 페이지 머무름 요청의 지표 — 뒤 두 개(머문 시간 초 · 사용자 수 · 작업 0566)는 못 받아도 행을 남기고 그 칸만 null · 사용자 수는 날짜별 표와 같은 activeUsers */
const REQUIRED_METRICS = ["screenPageViews", "sessions", "engagementRate", "bounceRate", "screenPageViewsPerSession"];
export const ENGAGEMENT_METRICS = [...REQUIRED_METRICS, "userEngagementDuration", "activeUsers"];

/** 소수 글만 숫자로 (음수 · Infinity · 빈 글은 null) */
const decimalOf = (v: string | null | undefined): number | null => (v && /^\d+(\.\d+)?$/.test(v) && Number.isFinite(Number(v)) ? Number(v) : null);
const rateOf = (v: string | null | undefined): number | null => {
  const n = decimalOf(v);
  return n !== null && n <= 1 ? n : null;
};

export function engagementRows(apiJson: unknown): EngagementRow[] {
  return cellsOf(apiJson, ["pagePath"], REQUIRED_METRICS).flatMap((c) => {
    const path = textOf(c.pagePath);
    const views = countOf(c.screenPageViews);
    const sessions = countOf(c.sessions);
    const engagementRate = rateOf(c.engagementRate);
    const bounceRate = rateOf(c.bounceRate);
    const viewsPerSession = decimalOf(c.screenPageViewsPerSession);
    const users = countOf(c.activeUsers);
    const engagementSeconds = decimalOf(c.userEngagementDuration);
    return path !== null && views !== null && sessions !== null && engagementRate !== null && bounceRate !== null && viewsPerSession !== null ? [{ path, views, sessions, engagementRate, bounceRate, viewsPerSession, users, engagementSeconds }] : [];
  });
}

/** 페이지뷰 많은 순(같으면 경로 글자순) 위 top 개 · 행이 없으면 null (빈 표를 저장하지 않음) */
export function engagementSnapshot(rows: EngagementRow[], range: { from: string; to: string }, top = TOP): PageEngagementData | null {
  if (rows.length === 0) return null;
  const pages = [...rows].sort((a, b) => b.views - a.views || compareText(a.path, b.path)).slice(0, top);
  return { from: range.from, to: range.to, pages };
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** end 로 끝나는 days(기본 28)일 구간 — 양끝 포함 (GA4 "28daysAgo ~ yesterday" 와 같은 길이) */
export function rangeEndingOn(end: string, days = 28): { from: string; to: string } {
  const t = Date.parse(`${end}T00:00:00Z`);
  return { from: iso(t - (days - 1) * 86400_000), to: end };
}

/** 오늘 값은 덮어쓰고(INSERT OR REPLACE) · 기준값은 이미 있으면 바뀌지 않음(INSERT OR IGNORE) · null 이면 그 줄을 쓰지 않음(지우지도 않음) */
export function engagementSql(current: PageEngagementData | null, syncedAt: string, baseline: PageEngagementData | null = null): string {
  return [current ? snapshotRowSql("REPLACE", SNAPSHOT_KEYS.ga4Engagement, current, syncedAt) : null, baseline ? snapshotRowSql("IGNORE", SNAPSHOT_KEYS.ga4EngagementBaseline, baseline, syncedAt) : null].filter((l): l is string => l !== null).join("\n");
}
