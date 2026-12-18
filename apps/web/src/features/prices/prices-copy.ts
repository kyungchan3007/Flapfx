// /prices(여행 물가) 큰 문장 (작업 0170 · Figma 04) — 물가가 가장 낮은 나라 + 세계은행 자료 연도 · 줄이 없으면 null (지어내지 않음)
import { currencyName } from "@hav/shared/currency";
import { eunNeun } from "@hav/shared/josa";
import { BAND_EDGE, countriesOf } from "@hav/shared/travel";
export function pricesHeadline(rows: { name: string; relative: number; year: number }[]): { title: string; note: string } | null {
  if (rows.length === 0) return null;
  const low = rows.reduce((a, b) => (b.relative < a.relative ? b : a));
  const note = `세계은행 ${low.year}년 자료`;
  if (!(low.relative < 1)) return { title: "한국보다 물가가 낮은 나라가 없습니다", note };
  return { title: `${low.name}${eunNeun(low.name)} 한국보다 ${Math.round((1 - low.relative) * 100)}% 저렴합니다`, note };
}

/** 고른 나라 기준 큰 문장 (작업 0201) — 그 나라 줄이 없으면 null (쓰는 쪽이 위의 가장 싼 나라 문장을 씀) · 구간 3칸과 같은 기준(BAND_EDGE) */
export function pickedHeadline(country: string | null | undefined, rows: { country: string; name: string; relative: number; year: number }[]): { title: string; note: string } | null {
  if (!country) return null;
  const row = rows.find((r) => r.country === country);
  if (!row) return null;
  const note = `세계은행 ${row.year}년 자료`;
  const who = `${row.name}${eunNeun(row.name)}`;
  if (row.relative < BAND_EDGE.cheap) return { title: `${who} 한국보다 ${Math.round((1 - row.relative) * 100)}% 저렴합니다`, note };
  if (row.relative > BAND_EDGE.pricey) return { title: `${who} 한국보다 ${Math.round((row.relative - 1) * 100)}% 비쌉니다`, note };
  return { title: `${who} 한국과 물가가 비슷합니다`, note };
}

/** 통화별 페이지의 첫 제목 (작업 0619) — rows 는 그 통화를 쓰는 나라 중 물가 값이 있는 줄 · noData 는 값이 없는 나라 수
 *  값이 없는 나라가 있으면 "가장 저렴" 이라고 하지 않고 값이 있는 나라 중 가장 낮은 곳만 말함 */
export function currencyHeadline(name: string, rows: { country: string; name: string; relative: number; year: number }[], noData: number): string {
  const who = `${name} 쓰는`;
  if (rows.length === 0) return `${who} 나라 물가`;
  const low = rows.reduce((a, b) => (b.relative < a.relative ? b : a));
  if (rows.length === 1 || noData > 0) return `${who} ${pickedHeadline(low.country, rows)!.title}`;
  const josa = eunNeun(low.name) === "은" ? "이" : "가";
  return `${who} 나라 중 ${low.name}${josa} 가장 저렴합니다`;
}

/** 첫 면의 나라 줄과 제목 — 통화별 페이지는 그 통화를 쓰는 나라만 (고른 나라가 그 통화를 쓰지 않으면 제목이 바뀌지 않게) */
export function headerView<T extends { country: string; name: string; relative: number; year: number }>(currency: string | null, rows: T[]): { rows: T[]; title: string | null } {
  if (currency === null) return { rows, title: pricesHeadline(rows)?.title ?? null };
  const users = countriesOf(currency);
  const mine = rows.filter((r) => users.includes(r.country));
  return { rows: mine, title: currencyHeadline(currencyName(currency), mine, users.length - mine.length) };
}

// 물가 자료가 없을 때의 카드 글 (작업 0407 · 오류 정의 4번) — 받으려다 실패(missing · 빨간 점) · 받았는데 여행지 나라 자료가 없음(pending · 노란 점) · 기술 이유는 글에 쓰지 않음(로그에만)
const PRICES_EMPTY_LINKS = [
  { label: "오늘 환율", href: "/" },
  { label: "통화 둘러보기", href: "/currencies" },
  { label: "직구 계산", href: "/calc" },
];
export const PRICES_EMPTY = {
  missing: { title: "나라별 물가 수준을 아직 받지 못했습니다", reason: "받으면 이 자리에 나라별 물가가 바로 표시됩니다. 숫자를 만들어 보여 주지 않습니다.", links: PRICES_EMPTY_LINKS },
  pending: { title: "나라별 물가 수준이 아직 준비 중입니다", reason: "여행지 나라의 자료가 올라오면 이 자리에 바로 표시됩니다. 숫자를 만들어 보여 주지 않습니다.", links: PRICES_EMPTY_LINKS },
} as const;
