// GA4 브라우저 오류 (작업 0520) — exception 이벤트 응답 → 행 → 날짜별 · 문구 · 경로 위 10개 · 어제 값 → 저장 SQL · 알림 글
//   scripts/ga4-sync.ts 가 설치 없이 node 로 부름 → 패키지 이름(@hav/*) 가져오기 없음 · 상대 경로는 .ts 까지
//   eventName 은 코드에서 거름 · 못 받은 값은 지어내지 않음 · 저장은 team_snapshots 의 ga4-exceptions 한 장(값이 바뀔 때만)
import { SNAPSHOT_KEYS } from "../../../db/snapshot-keys.ts";
import { compareText, isRecord } from "../../../shared/plain/guards.ts";
import { snapshotRowSql } from "../../../shared/plain/sql.ts";
import type { ErrorData } from "../snapshots.ts";
import { cellsOf, countOf, dayOf, textOf } from "./report.ts";

export type ErrorDayRow = { day: string; count: number };
export type ErrorPathRow = { day: string; path: string; count: number };
export type ErrorMessageRow = { day: string; kind: string; text: string; count: number };

const TOP = 10;
const MAX_MESSAGE = 100;
const ALERT_MESSAGE = 60;
const NOT_SET = "(not set)";

const hasHeaders = (headers: unknown, wanted: string[]): boolean => Array.isArray(headers) && wanted.every((name) => headers.some((h) => isRecord(h) && h.name === name));

/** 헤더 수만큼의 { value: 글 } 인지 */
const isValueList = (values: unknown, headers: unknown): boolean =>
  Array.isArray(values) && Array.isArray(headers) && values.length === headers.length && values.every((v) => isRecord(v) && typeof v.value === "string");

/** 정상 응답 모양인지 — 깨진 200 응답을 0건으로 읽지 않기 위함 · GA4 는 0건이면 rows 를 뺌 · 한 행이라도 다르면 응답 전체가 거짓 */
export function isErrorReport(apiJson: unknown, dimensions: string[]): boolean {
  if (!isRecord(apiJson)) return false;
  const { dimensionHeaders, metricHeaders, rows } = apiJson;
  if (!hasHeaders(dimensionHeaders, dimensions) || !hasHeaders(metricHeaders, ["eventCount"])) return false;
  if (rows === undefined) return true;
  return Array.isArray(rows) && rows.every((row) => isRecord(row) && isValueList(row.dimensionValues, dimensionHeaders) && isValueList(row.metricValues, metricHeaders));
}

/** exception 이벤트 행만 — 날짜 · 건수가 읽히는 것 */
export function exceptionCells(apiJson: unknown, dims: string[]) {
  return cellsOf(apiJson, ["date", "eventName", ...dims], ["eventCount"]).flatMap((c) => {
    const day = dayOf(c.date);
    const count = countOf(c.eventCount);
    return c.eventName === "exception" && day && count !== null ? [{ c, day, count }] : [];
  });
}

export const errorDayRows = (apiJson: unknown): ErrorDayRow[] => exceptionCells(apiJson, []).map(({ day, count }) => ({ day, count }));

export const errorPathRows = (apiJson: unknown): ErrorPathRow[] =>
  exceptionCells(apiJson, ["pagePath"]).flatMap(({ c, day, count }) => {
    const path = textOf(c.pagePath);
    return path === null ? [] : [{ day, path, count }];
  });

export const errorMessageRows = (apiJson: unknown): ErrorMessageRow[] =>
  exceptionCells(apiJson, ["customEvent:error_kind", "customEvent:description"]).flatMap(({ c, day, count }) => {
    const kind = textOf(c["customEvent:error_kind"]);
    const text = textOf(c["customEvent:description"])?.slice(0, MAX_MESSAGE);
    return text && text !== NOT_SET && kind !== null ? [{ day, kind: kind === NOT_SET ? "" : kind, text, count }] : [];
  });

/** 같은 키끼리 합쳐 건수 많은 순(같으면 키 글 순) */
export function summed<T extends { count: number }, K extends object>(rows: T[], keyOf: (row: T) => K): (K & { count: number })[] {
  const sum = new Map<string, K & { count: number }>();
  for (const r of rows) {
    const key = keyOf(r);
    const id = JSON.stringify(key);
    sum.set(id, { ...key, count: (sum.get(id)?.count ?? 0) + r.count });
  }
  return [...sum].sort(([a, x], [b, y]) => y.count - x.count || compareText(a, b)).map(([, v]) => v);
}

export function errorSnapshot(days: ErrorDayRow[], paths: ErrorPathRow[], messages: ErrorMessageRow[] | null, range: { from: string; to: string }, yesterday: string): ErrorData {
  const byDay = summed(days, (r) => ({ day: r.day })).sort((a, b) => compareText(a.day, b.day));
  const byText = (rows: ErrorMessageRow[]) => summed(rows, (r) => ({ text: r.text, kind: r.kind }));
  return {
    from: range.from,
    to: range.to,
    days: byDay,
    messages: messages && byText(messages).slice(0, TOP).map(({ kind, text, count }) => ({ kind, text, count })),
    paths: summed(paths, (r) => ({ path: r.path })).slice(0, TOP),
    yesterday: {
      day: yesterday,
      count: byDay.find((d) => d.day === yesterday)?.count ?? 0,
      top: byText((messages ?? []).filter((m) => m.day === yesterday))[0]?.text ?? null,
    },
  };
}

/** 값이 바뀔 때만 씀 · null(받지 못함)이면 줄을 쓰지 않음 */
export const errorSql = (data: ErrorData | null, syncedAt: string): string => (data ? snapshotRowSql("CHANGED", SNAPSHOT_KEYS.ga4Errors, data, syncedAt) : "");

/** 텔레그램 한 줄 — 어제 1건 이상일 때만 */
export function errorAlert(data: ErrorData | null): string {
  if (!data || data.yesterday.count < 1) return "";
  const { day, count, top } = data.yesterday;
  return `어제(${day.slice(5)}) 브라우저 오류 ${count}건${top ? ` · 가장 많은 문구: ${top.slice(0, ALERT_MESSAGE)}` : ""}`;
}
