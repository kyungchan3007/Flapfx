// 요금 판 "N월 출발 실제 항공료" 값 (작업 0493) — 홈이 빌드 때 받은 항공권 출발일 달력에서만 · 이번 달 출발 · 오늘 이후 · 도시마다 최저가 · 싼 순서 6곳 · 없으면 null (숫자를 지어내지 않음)
import type { AirfareCalendar } from "@hav/shared/airfare";

export type FareRow = { rank: number; city: string; price: number; priceText: string; barPct: number; lowest: boolean };
export type FareRank = { month: number; rows: FareRow[]; cityCount: number; baseDate: string | null };

const MAX_ROWS = 6;

/** 가격 글 "26.8만 원" — 만 단위 소수 한 자리 */
export const fareWon = (price: number): string => `${(price / 10000).toFixed(1)}만 원`;

/** "2026-12-04" → "12.04" · 모르면 null */
const mmdd = (iso: string | null | undefined): string | null => {
  const m = iso?.match(/^\d{4}-(\d{2})-(\d{2})/);
  return m ? `${m[1]}.${m[2]}` : null;
};

/** today = 한국 시간 "YYYY-MM-DD" · 이번 달 오늘 이후 출발이 하나도 없으면 null */
export function fareRank(calendar: AirfareCalendar | null, today: string): FareRank | null {
  const prefix = today.slice(0, 7);
  const lows = (calendar?.cities ?? []).flatMap((c) => {
    const prices = c.days.filter((d) => d.depart.startsWith(prefix) && d.depart >= today).map((d) => d.price);
    return prices.length === 0 ? [] : [{ city: c.city, price: Math.min(...prices) }];
  });
  if (lows.length === 0) return null;
  const picked = lows.sort((a, b) => a.price - b.price || a.city.localeCompare(b.city, "ko")).slice(0, MAX_ROWS);
  const max = Math.max(...picked.map((p) => p.price));
  return {
    month: Number(today.slice(5, 7)),
    cityCount: lows.length,
    baseDate: mmdd(calendar?.fetchedOn),
    rows: picked.map((p, i) => ({ rank: i + 1, city: p.city, price: p.price, priceText: fareWon(p.price), barPct: (p.price / max) * 100, lowest: i === 0 })),
  };
}
