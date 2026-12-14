// 어드민 /traffic "검색에서 고른 나라" 표의 계산 (작업 0566) — 순수 함수 · 그리기는 search-country-table.tsx
// 횟수 많은 순(같으면 코드 글자순) · 나라 이름을 모르는 코드는 코드 그대로
import type { Ga4Report } from "@hav/shared/ga4";
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { countText } from "@/shared/format/count-text";

export type SearchCountryView = { code: string; name: string; countText: string };

/** 표 대신 보일 글 — 수집 전(null)과 받은 0건을 나눔 */
export const searchCountryEmptyText = (data: Ga4Report["searchCountries"]): string =>
  data ? "최근 28일에 검색에서 고른 나라가 없습니다" : "자료 없음 · GA4 에 맞춤 측정기준을 등록한 뒤 다음 수집(매일 04:50)부터 들어옵니다";

/** 자료가 없으면 null */
export function searchCountryViews(data: Ga4Report["searchCountries"]): SearchCountryView[] | null {
  if (!data) return null;
  return [...data.countries]
    .sort((a, b) => b.count - a.count || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0))
    .map((c) => ({ code: c.code, name: Object.hasOwn(TRAVEL_COUNTRIES, c.code) ? TRAVEL_COUNTRIES[c.code].name : c.code, countText: countText(c.count) }));
}
