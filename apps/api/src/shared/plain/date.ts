// 날짜 글자 도구 — 시간대 영향 없이 날짜 글자만 보고 판단 (의존 없음 · Worker 와 node 스크립트가 같이 씀)
//   한국 시각 · 기간 계산은 @hav/shared/date (Worker 쪽) — 여기는 스크립트도 써야 하는 것만

/** "20261123" → "2026-11-23" · 달력에 없는 날 · 다른 모양은 null */
export function compactDay(v: string | null | undefined): string | null {
  if (!v || !/^\d{8}$/.test(v)) return null;
  const d = `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6)}`;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d ? d : null;
}

/** YYYY-MM-DD 의 요일 (0 = 일요일) */
export const weekdayOf = (day: string): number => new Date(`${day}T00:00:00Z`).getUTCDay();

/** 토 · 일 */
export const isWeekendDay = (day: string): boolean => {
  const d = weekdayOf(day);
  return d === 0 || d === 6;
};
