// 여행 예산 계산 — "한국에서 하루 이만큼 쓰는 생활이면 그 나라에선 얼마" (작업 0088)
//   물가 수준(한국 = 1) 을 곱하기만 함 · 현지 통화는 오늘 매매기준율(1 외화당 원)로 나눔 — 둘 중 없는 값은 지어내지 않고 null (TRV-02)
//   나라 전체 가계 소비 평균이라 숙소 · 도시에 따라 다름 — 화면에 같이 적음

import { numberText } from "@hav/shared/format";
import { DAYS } from "@hav/ui/lib/input/input-filter";

// 식과 원 입력 해석은 예산 순위와 같이 써서 shared 에 (작업 0537)
export { type Budget, budgetOf, parseDaily } from "@hav/shared/travel";

/** 원은 천 원 단위로 반올림 (어림값이라 끝자리가 의미 없음) · 현지 통화는 정수 (1 미만 통화는 소수 둘째 자리) */
/** 환율 기준일 "2026-12-04" → "12-04" */
export const rateDateText = (date: string): string => date.slice(5);

/** 예산 카드 맨 아래 한 줄 — 물가 기준 연도(TRV-01) + 있으면 현지 통화 하루 · 환율 기준일 */
export const budgetNote = (year: number, local: { value: number; code: string; date: string } | null): string =>
  `물가 ${year}년 기준${local ? ` · 하루 ≈ ${localText(local.value, local.code)} · ${rateDateText(local.date)} 환율` : ""}`;

export const wonText = (v: number) => `${numberText(Math.round(v / 1000) * 1000)}원`;
export const localText = (v: number, code: string) =>
  `${numberText(v, { maximumFractionDigits: v < 100 ? 2 : 0 })} ${code}`;

/** 일수 입력 — 1 ~ 365 정수 (입력 한도 DAYS 와 같음) · 하루 예산 입력은 parseDaily */
export function parseDays(s: string): number | null {
  const t = s.trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= (DAYS.max ?? 0) ? n : null;
}

/**
 * 여행 하루 예산의 시작 나라 (작업 0212) — 직접 고른 나라 > 주소(?country=) > 여행지로 고른 나라 > 일본 > 목록 첫 나라
 * rows 는 화면 목록 순서(이름순) · 물가 자료에 없는 나라(두바이 등)는 건너뜀
 */
export function budgetCountry(a: { rows: { country: string }[]; chosen: string | null; fromUrl: string | null; pickedTrip: string | null; /** 나라 페이지(/prices/JPN)가 미리 골라 둔 나라 — 직접 고른 나라 다음 (작업 0344) */ initial?: string | null }): string {
  const has = (c: string | null): c is string => c !== null && a.rows.some((r) => r.country === c);
  if (has(a.chosen)) return a.chosen;
  if (has(a.initial ?? null)) return a.initial as string;
  if (has(a.fromUrl)) return a.fromUrl;
  if (has(a.pickedTrip)) return a.pickedTrip;
  return a.rows.some((r) => r.country === "JPN") ? "JPN" : (a.rows[0]?.country ?? "");
}
