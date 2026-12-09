// 통화 25개 고정 자료 (작업 0526: 한국은행 ECOS 세 통화 VND · PHP · TWD 추가 — 송금 환율 없음) — 목록 · 신호 · 한 달 변화 · 상세(1년 기록)
import type { FxChanges, FxHistory, FxLatest, FxRate } from "@hav/shared/fx";
import type { CurrencySignal, SignalList } from "@hav/shared/signal";

const CODES: [string, number, number][] = [
  ["USD", 1, 1385], ["JPY", 100, 912], ["EUR", 1, 1510], ["CNH", 1, 191], ["GBP", 1, 1750], ["CHF", 1, 1580], ["CAD", 1, 990], ["AUD", 1, 905],
  ["NZD", 1, 820], ["HKD", 1, 178], ["SGD", 1, 1030], ["THB", 1, 40.2], ["MYR", 1, 312], ["IDR", 100, 8.7], ["SEK", 1, 133], ["NOK", 1, 126],
  ["DKK", 1, 202], ["SAR", 1, 369], ["AED", 1, 377], ["KWD", 1, 4505], ["BHD", 1, 3674], ["BND", 1, 1029],
  ["VND", 100, 5.63], ["PHP", 1, 25.4], ["TWD", 1, 43.9],
];
/** 한국은행 ECOS 가 주는 통화 — 송금 환율(ttb · tts)이 없고 출처는 ecos */
const ECOS = new Set(["VND", "PHP", "TWD"]);
const DATE = "2026-12-04";
const RULE = { windowDays: 90, cheapAt: 0.2, expensiveAt: 0.8, minCoverage: 0.8 };
const day = (back: number) => new Date(Date.UTC(2026, 11, 4) - back * 86_400_000).toISOString().slice(0, 10);
const full = (currency: string, unit: number, baseRate: number): FxRate => ({ date: DATE, currency, unit, baseRate, ttb: ECOS.has(currency) ? null : baseRate * 0.99, tts: ECOS.has(currency) ? null : baseRate * 1.01, source: ECOS.has(currency) ? "ecos" : "koreaexim", fetchedAt: `${DATE}T09:00:00Z` });
const of = (code: string) => CODES.find((c) => c[0] === code)!;

export const codes = CODES.map((c) => c[0]);
export const latestAll: FxLatest = { date: DATE, rates: CODES.map((c) => full(...c)) };
export const signalList: SignalList = {
  rule: RULE,
  signals: CODES.map(([currency, unit, base], i) => ({ currency, signal: i % 3 === 0 ? "cheap" : i % 3 === 1 ? "normal" : "expensive", reason: "ok", percentile: (i % 10) / 10, latest: { date: DATE, value: base / unit }, median: (base / unit) * 1.01, max: (base / unit) * (1 + (i % 7) * 0.012) })),
};
export const changes: FxChanges = { days: 30, since: day(30), changes: CODES.map(([currency, unit, base], i) => ({ currency, from: { date: day(30), value: (base / unit) * (1 + (i % 5) * 0.01) }, to: { date: DATE, value: base / unit }, pct: -(i % 5) })) };

export function detailOf(code: string) {
  const [, unit, base] = of(code);
  const value = (back: number) => base * (1 + 0.05 * Math.sin(back / 23) + 0.02 * Math.sin(back / 5));
  const history: FxHistory = { currency: code, since: day(364), rates: Array.from({ length: 365 }, (_, i) => 364 - i).map((back) => ({ date: day(back), unit, baseRate: back === 0 ? base : value(back), ttb: null, tts: null, source: ECOS.has(code) ? "ecos" : "koreaexim" })) };
  const signal: CurrencySignal = { currency: code, rule: RULE, signal: "cheap", reason: "ok", percentile: 0.12, latest: { date: DATE, value: base / unit }, window: { from: day(89), to: DATE, count: 62, expected: 64 }, range: { min: (base / unit) * 0.97, max: (base / unit) * 1.06 }, method: "최근 90일 중 오늘 값의 위치", median: (base / unit) * 1.02 };
  return { code, rate: full(code, unit, base), signal: { ok: true as const, data: signal }, history: { ok: true as const, data: history }, levels: null, problem: null };
}
