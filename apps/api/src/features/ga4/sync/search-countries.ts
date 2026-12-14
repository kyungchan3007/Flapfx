// GA4 첫 화면 검색에서 고른 나라 (작업 0566) — 이벤트 home_search_pick 의 매개변수 country → 저장 SQL · GitHub Actions 가 scripts/ga4-sync.ts 로 부름
//   설치 없이 node 로 바로 도는 스크립트가 가져오는 파일이라 패키지 이름(@hav/*) 가져오기가 없음 (report.ts 와 같음)
//   GA4 에 맞춤 측정기준 country 가 없으면 이 요청만 건너뜀 · 지난 값은 지우지 않음 · 나라 값은 외부 데이터 — 제어 문자 제거 · 길이 제한 · SQL 이스케이프
//   저장: 새 표 없이 team_snapshots 의 키 ga4-search-countries · 매일 덮어씀 · 읽기는 ../snapshots.ts
import { SNAPSHOT_KEYS } from "../../../db/snapshot-keys.ts";
import { compareText } from "../../../shared/plain/guards.ts";
import { snapshotRowSql } from "../../../shared/plain/sql.ts";
import type { SearchCountryData } from "../snapshots.ts";
import { isErrorReport } from "./errors.ts";
import { cellsOf, countOf, textOf } from "./report.ts";

const DIMENSION = "customEvent:country";
type Range = { from: string; to: string };
type CountryRow = SearchCountryData["countries"][number];

/** runReport 요청 본문 */
export const searchCountryBody = (range: Range) => ({
  dateRanges: [{ startDate: range.from, endDate: range.to }],
  dimensions: [{ name: DIMENSION }],
  metrics: [{ name: "eventCount" }],
  dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { value: "home_search_pick" } } },
  limit: "100000",
});

/** 나라가 비었거나 (not set) 인 행(측정기준 등록 전 이벤트)은 버림 */
export function searchCountryRows(apiJson: unknown): CountryRow[] {
  return cellsOf(apiJson, [DIMENSION], ["eventCount"]).flatMap((c) => {
    const code = textOf(c[DIMENSION]);
    const count = countOf(c.eventCount);
    return code !== null && code.trim() !== "" && code !== "(not set)" && count !== null ? [{ code, count }] : [];
  });
}

/** 횟수 많은 순(같으면 코드 글자순) · 받은 0건은 빈 목록 (지난 값을 지움) */
export function searchCountrySnapshot(rows: CountryRow[], range: Range): SearchCountryData {
  return { from: range.from, to: range.to, countries: [...rows].sort((a, b) => b.count - a.count || compareText(a.code, b.code)) };
}

/** 실패 · 모양이 다른 200(GA4 는 0건이면 rows 만 뺌 · 헤더는 옴)은 던지지 않고 null + 경고 한 줄 · 경고는 공개 Actions 요약에 남으므로 응답 본문의 글은 담지 않음 */
export async function collectSearchCountries(send: (body: ReturnType<typeof searchCountryBody>) => Promise<Response>, range: Range, warn: (message: string) => void): Promise<SearchCountryData | null> {
  let status = "응답 없음";
  try {
    const res = await send(searchCountryBody(range));
    status = `HTTP ${res.status}`;
    const json: unknown = res.ok ? await res.json() : null;
    if (isErrorReport(json, [DIMENSION])) return searchCountrySnapshot(searchCountryRows(json), range);
  } catch {
    // 아래 경고 한 줄로
  }
  const hint = status === "HTTP 400" ? " · GA4 맞춤 측정기준 country 등록을 확인하세요" : "";
  warn(`검색 나라 요청 실패 — ${status}${hint}`);
  return null;
}

/** 오늘 값으로 덮어씀 · null 이면 줄을 쓰지 않음(지우지도 않음) */
export const searchCountrySql = (data: SearchCountryData | null, syncedAt: string): string => (data ? snapshotRowSql("REPLACE", SNAPSHOT_KEYS.ga4SearchCountries, data, syncedAt) : "");
