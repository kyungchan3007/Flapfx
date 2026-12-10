// 환율과 함께 보는 지표 — 받은 월 값 → 15개월 축 · 카드 4장 · 말풍선 · 값 표 (순수 · 작업 0536 · docs/domain/fx-drivers.md)
//   받지 못한 달 · 발표 전 달은 null — 숫자를 지어내지 않음 · 원인을 말하지 않고 같은 달 값을 나란히만 (DRV-03 · SIG-01)
import { monthIndex, periodOfIndex, shortPeriod } from "@hav/shared/date";
import { numberText, wonText } from "@hav/shared/format";
import { type Bar, type Point, type Tick, bandPath, barLayout, lineLayout } from "./fx-drivers-layout";
import { monthRates } from "./month-rate";

/** 화면 이름 → indicator_points series */
export const DRIVER_SERIES = {
  krRate: "ecos-macro:kr-base-rate",
  usRate: "ecos-macro:us-policy-rate",
  currentAccount: "ecos-macro:current-account",
  foreignPortfolio: "ecos-macro:foreign-portfolio",
  krCpi: "ecos-macro:kr-cpi",
  usCpi: "ecos-macro:us-cpi",
} as const;
/** 화면 15개월 + 물가 전년 대비에 쓰는 12개월 */
export const DRIVER_LIMIT = 27;

export type DriversInput = Record<keyof typeof DRIVER_SERIES, { period: string; value: number }[]>;
type Values = (number | null)[];
export type Country = "kr" | "us";
export type TickMark = { y: number; text: string };
export type LinePlot = {
  kind: "line";
  ticks: TickMark[];
  band: string;
  lines: { country: Country; path: string; end: (Point & { text: string; labelY: number }) | null; at: (Point | null)[] }[];
};
export type BarPlot = {
  kind: "bar";
  ticks: TickMark[];
  zero: number;
  bars: (Bar | null)[];
  cap: { x: number; y: number; text: string; negative: boolean } | null;
  /** 발표 전 구간의 가운데 x */
  pending: number | null;
};
export type Tip = { title: string; x: number; side: "after" | "before"; rows: { country?: Country; text: string }[]; rate: string | null; dots: (Point & { country: Country })[] };
export type DriverCard = {
  id: "rate-gap" | "current-account" | "foreign-portfolio" | "inflation";
  title: string;
  value: string | null;
  unit: string;
  fact?: string;
  legend?: string[];
  label: string;
  series: { name: string; values: Values }[];
  plot: LinePlot | BarPlot;
  tips: Tip[];
};
export type DriversView = { failed: boolean; months: string[]; axis: [string, string]; cards: DriverCard[]; table: { heads: string[]; rows: { month: string; cells: string[] }[] } };

const MONTHS = 15;
const COUNTRY: Country[] = ["kr", "us"];
const NAME = { kr: "한국", us: "미국" } as const;
const NONE = "–";
/** 끝 값 글자 두 개가 겹치지 않는 세로 거리 (그래프 높이 %) */
const LABEL_GAP = 15;

/** 받은 값 그대로 셋째 자리까지 · 끝 0 없음 */
const num = (v: number) => String(Number(v.toFixed(3)));
const monthTitle = (p: string) => `${p.slice(2, 4)}년 ${Number(p.slice(5, 7))}월`;
const monthName = (p: string) => `${Number(p.slice(5, 7))}월`;
const lastIndex = (values: Values) => values.findLastIndex((v) => v !== null);
/** 백만 달러 → 억 달러 (소수 없이) */
const eok = (v: number) => Math.round(v / 100) || 0;

const byPeriod = (list: { period: string; value: number }[]) => new Map(list.map((p) => [p.period, p.value]));
const along = (months: string[], pick: (period: string) => number | null): Values => months.map(pick);

/** 전년 같은 달 지수 대비(%) — 둘 중 하나라도 없으면 null */
function yearOverYear(index: Map<string, number>, period: string): number | null {
  const now = index.get(period);
  const before = index.get(periodOfIndex(monthIndex(period) - 12));
  return now === undefined || !before ? null : Math.round((now / before - 1) * 1000) / 10;
}

type Context = { months: string[]; rates: Map<string, number>; failed: boolean };

function tipsOf({ months, rates, failed }: Context, x: (i: number) => number, rows: (i: number) => Tip["rows"], dots: (i: number) => Tip["dots"]): Tip[] {
  return failed
    ? []
    : months.map((period, i) => {
        const rate = rates.get(period);
        return { title: monthTitle(period), x: x(i), side: i <= (months.length - 1) / 2 ? "after" : "before", rows: rows(i), rate: rate === undefined ? null : `원/달러 ${wonText(rate)}`, dots: dots(i) };
      });
}

function linePlot(context: Context, pair: Values[]): { plot: LinePlot; tips: Tip[] } {
  const layout = lineLayout(pair);
  const text = (v: number | null | undefined) => (v === null || v === undefined ? "발표 전" : `${num(v)}%`);
  const lines = layout.lines.map((line, i) => ({
    country: COUNTRY[i]!,
    path: line.path,
    at: line.at,
    end: line.end && { ...line.end, text: text(pair[i]![lastIndex(pair[i]!)]), labelY: line.end.y },
  }));
  const [a, b] = lines.map((l) => l.end);
  if (a && b && Math.abs(a.y - b.y) < LABEL_GAP) {
    const middle = (a.y + b.y) / 2;
    const half = a.y <= b.y ? -LABEL_GAP / 2 : LABEL_GAP / 2;
    a.labelY = middle + half;
    b.labelY = middle - half;
  }
  const plot: LinePlot = {
    kind: "line",
    ticks: layout.ticks.map((t: Tick) => ({ y: t.y, text: `${num(t.value)}%` })),
    band: "",
    lines,
  };
  const tips = tipsOf(
    context,
    (i) => (i / (context.months.length - 1)) * 100,
    (i) => pair.map((values, k) => ({ country: COUNTRY[k]!, text: `${NAME[COUNTRY[k]!]} ${text(values[i])}` })),
    (i) => lines.flatMap((l) => (l.at[i] ? [{ ...l.at[i], country: l.country }] : [])),
  );
  return { plot, tips };
}

function barPlot(context: Context, values: Values): { plot: BarPlot; tips: Tip[] } {
  const layout = barLayout(values);
  const n = values.length;
  const center = (i: number) => ((i + 0.5) / n) * 100;
  const last = lastIndex(values);
  const bar = layout.bars[last];
  const v = values[last];
  const plot: BarPlot = {
    kind: "bar",
    ticks: layout.ticks.map((t) => ({ y: t.y, text: `${numberText(t.value)}억` })),
    zero: layout.zero,
    bars: layout.bars,
    cap: bar && typeof v === "number" ? { x: center(last), y: bar.negative ? bar.top + bar.height : bar.top, text: `${numberText(v)}억`, negative: bar.negative } : null,
    pending: last >= 0 && last < n - 1 ? ((last + 1 + n) / 2 / n) * 100 : null,
  };
  const tips = tipsOf(context, center, (i) => [{ text: typeof values[i] === "number" ? `${numberText(values[i])}억 달러` : "발표 전" }], () => []);
  return { plot, tips };
}

/** 큰 숫자 아래 한 줄 — 최근 발표 달과 비교할 달의 값 */
function compared(months: string[], values: Values, raw: Map<string, number>, back: number, word: string): { month: string; value: string; fact: string } | null {
  const last = lastIndex(values);
  if (last < 0) return null;
  const period = months[last]!;
  const before = raw.get(periodOfIndex(monthIndex(period) - back));
  return { month: monthName(period), value: numberText(values[last]!), fact: `${monthName(period)} · ${word} ${before === undefined ? "값 없음" : `${numberText(eok(before))}억`}` };
}

export function fxDriversView(input: DriversInput | null, history: readonly { date: string; baseRate: number }[], today: string): DriversView {
  const end = monthIndex(today);
  const months = Array.from({ length: MONTHS }, (_, i) => periodOfIndex(end - MONTHS + 1 + i));
  const failed = input === null;
  const context: Context = { months, rates: monthRates(history), failed };
  const raw = (key: keyof DriversInput) => byPeriod(input?.[key] ?? []);
  const empty = failed ? "받지 못함" : "받은 값 없음";

  // 한미 금리 차이 = 한국 − 미국 · 둘 다 있는 가장 최근 달
  const rate = [raw("krRate"), raw("usRate")].map((m) => along(months, (p) => m.get(p) ?? null));
  const [kr, us] = rate as [Values, Values];
  const both = kr.findLastIndex((v, i) => v !== null && us[i] !== null);
  const rateLegend = [kr, us].map((v, i) => `${NAME[COUNTRY[i]!]} ${both < 0 ? NONE : `${num(v[both]!)}%`}`);
  const rateLine = linePlot(context, rate);
  rateLine.plot.band = bandPath(rateLine.plot.lines[0]!.at, rateLine.plot.lines[1]!.at);

  const accountRaw = raw("currentAccount");
  const account = along(months, (p) => (accountRaw.has(p) ? eok(accountRaw.get(p)!) : null));
  const accountNow = compared(months, account, accountRaw, 12, "1년 전");

  const portfolioRaw = raw("foreignPortfolio");
  const portfolio = along(months, (p) => (portfolioRaw.has(p) ? eok(portfolioRaw.get(p)!) : null));
  const portfolioNow = compared(months, portfolio, portfolioRaw, 1, "전달");

  const cpi = [raw("krCpi"), raw("usCpi")].map((m) => along(months, (p) => yearOverYear(m, p)));
  const latest = cpi.map((v) => v[lastIndex(v)] ?? null);
  const cpiLegend = latest.map((v, i) => `${NAME[COUNTRY[i]!]} ${v === null ? NONE : `${num(v)}%`}`);

  const barCard = (id: "current-account" | "foreign-portfolio", title: string, values: Values, now: ReturnType<typeof compared>): DriverCard => ({
    id,
    title,
    value: now?.value ?? null,
    unit: "억 달러",
    fact: now?.fact ?? empty,
    label: `${title} ${MONTHS}개월 그래프, ${now ? `${now.month} ${now.value}억 달러` : empty}`,
    series: [{ name: title, values }],
    ...barPlot(context, values),
  });

  const cards: DriverCard[] = [
    {
      id: "rate-gap",
      title: "한미 금리 차이",
      value: both < 0 ? null : num(kr[both]! - us[both]!),
      unit: "%p",
      legend: rateLegend,
      label: `한미 금리 차이 ${MONTHS}개월 그래프, ${both < 0 ? empty : rateLegend.join(", ")}`,
      series: rate.map((values, i) => ({ name: NAME[COUNTRY[i]!], values })),
      ...rateLine,
    },
    barCard("current-account", "경상수지", account, accountNow),
    barCard("foreign-portfolio", "외국인 증권투자", portfolio, portfolioNow),
    {
      id: "inflation",
      title: "물가상승률",
      value: latest[0] === null || latest[0] === undefined ? null : num(latest[0]),
      unit: "%",
      legend: cpiLegend,
      label: `물가상승률 ${MONTHS}개월 그래프, ${latest.every((v) => v === null) ? empty : cpiLegend.join(", ")}`,
      series: cpi.map((values, i) => ({ name: NAME[COUNTRY[i]!], values })),
      ...linePlot(context, cpi),
    },
  ];

  const columns: [string, Values, (v: number) => string][] = [
    ["한국 기준금리", kr, (v) => `${num(v)}%`],
    ["미국 정책금리", us, (v) => `${num(v)}%`],
    ["경상수지(억 달러)", account, numberText],
    ["외국인 증권투자(억 달러)", portfolio, numberText],
    ["한국 물가상승률", cpi[0]!, (v) => `${num(v)}%`],
    ["미국 물가상승률", cpi[1]!, (v) => `${num(v)}%`],
  ];
  const table = {
    heads: ["달", ...columns.map(([head]) => head), "원/달러"],
    rows: months.map((period, i) => {
      const won = context.rates.get(period);
      return {
        month: monthTitle(period),
        cells: [...columns.map(([, values, text]) => (typeof values[i] === "number" ? text(values[i]) : failed ? "받지 못함" : "발표 전")), failed || won === undefined ? NONE : wonText(won)],
      };
    }),
  };

  return { failed, months, axis: [shortPeriod(months[0]!), shortPeriod(months.at(-1)!)], cards, table };
}
