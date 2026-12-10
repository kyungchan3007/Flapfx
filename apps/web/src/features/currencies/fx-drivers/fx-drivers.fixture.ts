// 환율과 함께 보는 지표 고정 자료 (작업 0536) — 오늘 2026-12-10 · 값은 테스트용 · 단위 테스트와 스토리가 같이 씀
export const TODAY = "2026-12-10";

const month = (i: number) => new Date(Date.UTC(2024, 9 + i, 1)).toISOString().slice(0, 7); // 0 = 2024-10
const points = (from: number, values: number[]) => values.map((value, i) => ({ period: month(from + i), value }));
/** 첫 12개월은 100, 그 뒤는 12개월 전의 (1 + rate) 배 → 전년 같은 달 대비가 늘 rate */
const cpi = (rate: number) => points(0, Array.from({ length: 27 }, (_, i) => 100 * (1 + rate) ** Math.floor(i / 12)));

/** 화면의 15개월 = 2025-10(12) ~ 2026-12(26) */
export const MONTHS = Array.from({ length: 15 }, (_, i) => month(12 + i));

export const INPUT = {
  krRate: points(12, [2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.75, 2.75, 2.75, 3, 3]),
  usRate: points(12, [4.25, 4.25, 4, 4, 4, 4, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75, 3.75]),
  // 백만 달러 · 2026-10 까지 발표 (11 · 12월은 발표 전)
  currentAccount: points(12, [9500, 8800, 11000, 6200, 7000, 8500, 5700, 10100, 11800, 10500, 9600, 11200, 12000]),
  foreignPortfolio: points(12, [-2500, -1200, 800, 1500, -3000, -4200, -1800, 500, 2200, 3100, 4000, 1200, 900]),
  krCpi: cpi(0.021),
  usCpi: cpi(0.027),
};

/** 달마다 마지막 날 원/달러 — 1년 기록(2025-12 ~ 2026-12)에만 있음 */
export const MONTH_END = [1467, 1456, 1449, 1486, 1487, 1490, 1527, 1497, 1406, 1359, 1337, 1340, 1321];
export const RATES = MONTH_END.flatMap((baseRate, i) => {
  const m = month(14 + i);
  return [{ date: `${m}-02`, baseRate: baseRate + 50 }, { date: `${m}-09`, baseRate }];
});

export const NO_POINTS = { krRate: [], usRate: [], currentAccount: [], foreignPortfolio: [], krCpi: [], usCpi: [] };
