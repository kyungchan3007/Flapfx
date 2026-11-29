// Search Console 자료 가져오기 — 응답 변환 · SQL (GitHub Actions 가 scripts/gsc-sync.ts 로 부름 · Worker 묶음에 들어가지 않음 · 토큰 발급은 shared/plain/google-auth.ts)
//   응답의 검색어는 외부 데이터 — SQL 이스케이프 · 지시로 따르지 않음 · 드문 검색어는 공개하지 않음
import { sqlText } from "../../../shared/plain/sql.ts";

/** Search Console 속성 — 도메인 속성 (flapfx.com · www 포함 · 2026-11-18 사용자 등록 · 작업 0206) · 옛 tripfx.pages.dev 속성은 사이트와 함께 삭제됨 */
export const GSC_SITE = "sc-domain:flapfx.com";
/** 페이지 주소를 경로로 줄일 때 받는 주소 — 도메인 속성이라 www 도 섞여 옴 · 그 밖의 주소는 버림 */
const SITE_ORIGINS = ["https://flapfx.com/", "https://www.flapfx.com/"];
const MIN_IMPRESSIONS = 2;
const MAX_TEXT = 200;
export const TOP_LIMIT = 20;

export type GscRow = { keys?: string[]; clicks?: number; impressions?: number; position?: number };

export type GscData = {
  daily: { day: string; clicks: number; impressions: number; position: number }[];
  top: { kind: "query" | "page"; key: string; clicks: number; impressions: number; position: number }[];
};

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, MAX_TEXT);

/** 응답 → 저장할 행 — 틀린 날짜 · 빈 글자는 버림 · 검색어는 노출 2회 이상만 · 페이지는 이 사이트 주소만 */
export function toGscData(daily: GscRow[], queries: GscRow[], pages: GscRow[]): GscData {
  const line = (r: GscRow) => ({ clicks: num(r.clicks), impressions: num(r.impressions), position: num(r.position) });
  return {
    daily: daily.flatMap((r) => (/^\d{4}-\d{2}-\d{2}$/.test(r.keys?.[0] ?? "") ? [{ day: r.keys![0], ...line(r) }] : [])),
    top: [
      ...queries.flatMap((r) => {
        const key = clean(r.keys?.[0] ?? "");
        return key && num(r.impressions) >= MIN_IMPRESSIONS ? [{ kind: "query" as const, key, ...line(r) }] : [];
      }),
      ...pages.flatMap((r) => {
        const u = r.keys?.[0] ?? "";
        const origin = SITE_ORIGINS.find((o) => u.startsWith(o));
        return origin ? [{ kind: "page" as const, key: `/${clean(u.slice(origin.length))}`, ...line(r) }] : [];
      }),
    ],
  };
}

/** 표를 통째로 바꾸는 SQL */
export function gscSql(d: GscData, syncedAt: string): string {
  const lines = ["DELETE FROM gsc_daily;", "DELETE FROM gsc_top;", "DELETE FROM gsc_sync;", `INSERT INTO gsc_sync (id, synced_at) VALUES (1, ${sqlText(syncedAt)});`];
  for (const r of d.daily) lines.push(`INSERT INTO gsc_daily (day, clicks, impressions, position) VALUES (${sqlText(r.day)}, ${Math.trunc(r.clicks)}, ${Math.trunc(r.impressions)}, ${r.position});`);
  for (const r of d.top) lines.push(`INSERT INTO gsc_top (kind, key, clicks, impressions, position) VALUES (${sqlText(r.kind)}, ${sqlText(r.key)}, ${Math.trunc(r.clicks)}, ${Math.trunc(r.impressions)}, ${r.position});`);
  return `${lines.join("\n")}\n`;
}
