// 12달 막대 — 국제항공료 지수 달별 평균(travelTiming)을 막대 높이 · 색 종류로 (작업 0217 · 시안 B)
// 가장 싼 달 = low(노랑) · 가장 비싼 달 = high(빨강) · 나머지 값 있는 달 = mid(연한 파랑) · 값 없는 달 = none (막대 없음 · 지어내지 않음)
import type { AirfareCalendar } from "@hav/shared/airfare";
import { hbarWidth } from "@hav/ui/lib/chart/month-bars-layout";
import { type FareRank, fareRank } from "./fare-rank-view";
import type { TravelTiming } from "./travel-timing";

/** value = 지수 평균 소수 한 자리 글 · now = 이번 달이고 값이 있음 · widthPct = 가로 막대 폭 % (작업 0493) */
export type YearBar = { month: number; heightPct: number | null; tone: "high" | "low" | "mid" | "none"; value: string | null; now: boolean; widthPct: number | null };

const LOW_PCT = 20; // 가장 싼 달 높이
const HIGH_PCT = 92; // 가장 비싼 달 높이
const FLAT_PCT = 56; // 모두 같은 값일 때

/** ready 가 아니면 [] · 항상 1~12월 12개 · 높이는 가장 싼 달 20% ~ 가장 비싼 달 92% 사이 선형 · nowMonth 를 안 주면 이번 달 표시 없음 */
export function yearBars(t: TravelTiming, nowMonth: number | null = null): YearBar[] {
  if (t.kind !== "ready") return [];
  const avgs = t.months.map((m) => m.avg);
  const lo = Math.min(...avgs);
  const hi = Math.max(...avgs);
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const m = t.months.find((x) => x.month === month);
    if (!m) return { month, heightPct: null, tone: "none" as const, value: null, now: false, widthPct: null };
    const heightPct = hi === lo ? FLAT_PCT : LOW_PCT + ((m.avg - lo) / (hi - lo)) * (HIGH_PCT - LOW_PCT);
    const tone = month === t.priciest ? "high" : month === t.cheapest ? "low" : "mid";
    return { month, heightPct, tone, value: m.avg.toFixed(1), now: month === nowMonth, widthPct: hbarWidth(m.avg, lo, hi) };
  });
}

/** 그래프 이름 — 달마다 값 · 이번 달(지수가 있을 때만) · 가장 높은 달 · 가장 낮은 달 · ready 가 아니면 "" */
export function yearAria(t: TravelTiming, nowMonth: number | null = null): string {
  if (t.kind !== "ready") return "";
  const bars = yearBars(t, nowMonth);
  const values = bars.filter((b) => b.value !== null).map((b) => `${b.month}월 ${b.value}`).join(", ");
  const now = bars.find((b) => b.now);
  return `1월부터 12월까지 국제항공료 지수 막대. ${now ? `이번 달은 ${now.month}월입니다. ` : ""}${values}. ${t.priciest}월이 가장 높고 ${t.cheapest}월이 가장 낮습니다`;
}

const KST_MS = 9 * 60 * 60 * 1000;
/** 한국 시간(UTC+9) 달 1~12 */
export const koreaMonth = (now: Date): number => new Date(now.getTime() + KST_MS).getUTCMonth() + 1;
/** 한국 시간 날짜 "YYYY-MM-DD" */
export const koreaToday = (now: Date): string => new Date(now.getTime() + KST_MS).toISOString().slice(0, 10);

/** 12달 막대 왼쪽 눈금 — 막대 높이(가장 싼 달 20% ~ 가장 비싼 달 92% 선형)와 같은 직선 위의 실제 지수 값 (가로선 4줄 25 · 50 · 75 · 100%) · 값 글은 정수 · ready 가 아니면 [] */
export function yearTicks(t: TravelTiming): { f: number; t: string }[] {
  if (t.kind !== "ready") return [];
  const avgs = t.months.map((m) => m.avg);
  const lo = Math.min(...avgs);
  const hi = Math.max(...avgs);
  if (hi === lo) return [];
  return [0.25, 0.5, 0.75, 1].map((f) => ({ f, t: String(Math.round(lo + ((f * 100 - LOW_PCT) / (HIGH_PCT - LOW_PCT)) * (hi - lo))) }));
}

/** 홈 12달 구역이 그릴 것을 한 번에 — now 를 안 주면 빌드 시각 · 이번 달은 한국 시간 */
export function yearView(t: TravelTiming, calendar: AirfareCalendar | null, now: Date = new Date()): { bars: YearBar[]; label: string; nowMonth: number | null; rank: FareRank | null } {
  const month = koreaMonth(now);
  const bars = yearBars(t, month);
  return { bars, label: yearAria(t, month), nowMonth: bars.find((b) => b.now)?.month ?? null, rank: fareRank(calendar, koreaToday(now)) };
}
