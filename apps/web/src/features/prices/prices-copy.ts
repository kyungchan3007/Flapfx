// /prices(여행 물가) 큰 문장 (작업 0170 · Figma 04) — 물가가 가장 낮은 나라 + 세계은행 자료 연도 · 줄이 없으면 null (지어내지 않음)
import { BAND_EDGE } from "@hav/shared/travel";
export function pricesHeadline(rows: { name: string; relative: number; year: number }[]): { title: string; note: string } | null {
  if (rows.length === 0) return null;
  const low = rows.reduce((a, b) => (b.relative < a.relative ? b : a));
  const note = `세계은행 ${low.year}년 자료`;
  if (!(low.relative < 1)) return { title: "한국보다 물가가 낮은 나라가 없습니다", note };
  const last = low.name.charCodeAt(low.name.length - 1);
  const josa = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 !== 0 ? "은" : "는";
  return { title: `${low.name}${josa} 한국보다 물가가 ${Math.round((1 - low.relative) * 100)}% 낮습니다`, note };
}

const josaOf = (name: string): "은" | "는" => {
  const last = name.charCodeAt(name.length - 1);
  return last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 !== 0 ? "은" : "는";
};

/** 고른 나라 기준 큰 문장 (작업 0201) — 그 나라 줄이 없으면 null (쓰는 쪽이 위의 가장 싼 나라 문장을 씀) · 구간 3칸과 같은 기준(BAND_EDGE) */
export function pickedHeadline(country: string | null | undefined, rows: { country: string; name: string; relative: number; year: number }[]): { title: string; note: string } | null {
  if (!country) return null;
  const row = rows.find((r) => r.country === country);
  if (!row) return null;
  const note = `세계은행 ${row.year}년 자료`;
  const who = `${row.name}${josaOf(row.name)}`;
  if (row.relative < BAND_EDGE.cheap) return { title: `${who} 한국보다 물가가 ${Math.round((1 - row.relative) * 100)}% 낮습니다`, note };
  if (row.relative > BAND_EDGE.pricey) return { title: `${who} 한국보다 물가가 ${Math.round((row.relative - 1) * 100)}% 높습니다`, note };
  return { title: `${who} 한국과 물가가 비슷합니다`, note };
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
