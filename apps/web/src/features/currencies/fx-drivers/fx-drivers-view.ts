// 환율과 함께 보는 지표 — 받은 월 값 → 15개월 축 · 카드 4장 · 말풍선 · 값 표 (순수 · 작업 0536 · docs/domain/fx-drivers.md)
//   받지 못한 달 · 발표 전 달은 null — 숫자를 지어내지 않음 · 빈 칸의 글은 "받지 못함"(요청 실패) · "발표 전"(받은 최신 달 뒤) · "값 없음" 을 가림 · 원인을 말하지 않고 같은 달 값을 나란히만 (DRV-03 · SIG-01)
import { monthIndex, periodOfIndex, shortPeriod } from "@hav/shared/date";
import { numberText, wonText } from "@hav/shared/format";
import { type Bar, type Point, type Tick, bandPath, barLayout, endLabelYs, lineLayout, splitPath } from "./fx-drivers-layout";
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

/** null = 그 계열의 요청이 실패 */
export type DriversInput = Record<keyof typeof DRIVER_SERIES, { period: string; value: number }[] | null>;
type Values = (number | null)[];
export type Country = "kr" | "us";
export type TickMark = { y: number; text: string };
export type LinePlot = {
  kind: "line";
  ticks: TickMark[];
  band: string;
  /** 비교 기준 달 — 그 뒤로 더 이어지는 선이 있을 때만 (세로 안내선 · 달 글자) */
  mark?: { x: number; text: string };
  /** later = 기준 달 뒤 점선 */
  lines: { country: Country; path: string; later?: string; end: (Point & { text: string; labelY: number }) | null; at: (Point | null)[] }[];
};
export type BarPlot = {
  kind: "bar";
  ticks: TickMark[];
  zero: number;
  bars: (Bar | null)[];
  cap: { x: number; y: number; text: string; negative: boolean } | null;
  /** 가로축 양 끝 — 끝은 마지막 발표 달 (발표 전 달은 칸을 만들지 않음) */
  axis: [string, string];
  list: BarRows;
};
/** 휴대폰 가로 막대 — 오래된 달 → 마지막 발표 달 · empty 는 받은 값이 하나도 없을 때의 글 · zero 는 음수가 있을 때만(가로 %) · pending 은 그 뒤 발표 전 달 한 줄 */
export type BarRows = {
  rows: { month: string; text: string; bar: { left: number; width: number; negative: boolean } | null; latest: boolean }[];
  zero: number | null;
  pending: string | null;
  empty: string | null;
};
export type Tip = { title: string; x: number; side: "after" | "before"; rows: { country?: Country; text: string }[]; rate: string | null; dots: (Point & { country: Country })[] };
export type DriverCard = {
  id: "rate-gap" | "current-account" | "foreign-portfolio" | "inflation";
  title: string;
  /** 요청이 실패한 계열이 있음 */
  missing: boolean;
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
const LOST = "받지 못함";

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
/** 값이 없는 칸(i 번째 달)의 글 */
type Blank = (i: number) => string;

function tipsOf({ months, rates, failed }: Context, x: (i: number) => number, rows: (i: number) => Tip["rows"], dots: (i: number) => Tip["dots"]): Tip[] {
  return failed
    ? []
    : months.map((period, i) => {
        const rate = rates.get(period);
        return { title: monthTitle(period), x: x(i), side: i <= (months.length - 1) / 2 ? "after" : "before", rows: rows(i), rate: rate === undefined ? null : `원/달러 ${wonText(rate)}`, dots: dots(i) };
      });
}

/** shared = 두 나라 끝 값을 맞출 달 번호 · 음수면 선마다 마지막으로 받은 달 */
function linePlot(context: Context, pair: Values[], blanks: Blank[], shared: number): { plot: LinePlot; tips: Tip[] } {
  const layout = lineLayout(pair);
  const ends = layout.lines.map((line, i) => {
    const k = shared >= 0 ? shared : lastIndex(pair[i]!);
    const point = line.at[k];
    return point ? { ...point, text: `${num(pair[i]![k]!)}%` } : null;
  });
  const labelYs = endLabelYs(ends.map((end) => end?.y ?? null));
  const lines = layout.lines.map((line, i) => {
    const end = ends[i];
    const drawn = shared >= 0 ? splitPath(line.at, shared) : { path: line.path, later: "" };
    return { country: COUNTRY[i]!, path: drawn.path, later: drawn.later || undefined, at: line.at, end: end ? { ...end, labelY: labelYs[i]! } : null };
  });
  const mark = lines.some((l) => l.later) ? { x: (shared / (context.months.length - 1)) * 100, text: monthName(context.months[shared]!) } : undefined;
  const plot: LinePlot = {
    kind: "line",
    ticks: layout.ticks.map((t: Tick) => ({ y: t.y, text: `${num(t.value)}%` })),
    band: "",
    mark,
    lines,
  };
  const tips = tipsOf(
    context,
    (i) => (i / (context.months.length - 1)) * 100,
    (i) => pair.map((values, k) => ({ country: COUNTRY[k]!, text: `${NAME[COUNTRY[k]!]} ${typeof values[i] === "number" ? `${num(values[i])}%` : blanks[k]!(i)}` })),
    (i) => lines.flatMap((l) => (l.at[i] ? [{ ...l.at[i], country: l.country }] : [])),
  );
  return { plot, tips };
}

/** "2026-01" → "26.1" */
const rowMonth = (p: string) => `${p.slice(2, 4)}.${Number(p.slice(5, 7))}`;

function barRows(months: string[], values: Values, blank: Blank): BarRows {
  const last = lastIndex(values);
  if (last < 0) return { rows: [], zero: null, pending: null, empty: blank(0) === LOST ? "자료를 받지 못했습니다" : "받은 값 없음" };
  const have = values.filter((v) => v !== null);
  const min = Math.min(0, ...have);
  const span = Math.max(0, ...have) - min || 1;
  const zero = (-min / span) * 100;
  const rows = values.slice(0, last + 1).map((v, i) => {
    const width = v === null ? 0 : (Math.abs(v) / span) * 100;
    return {
      month: rowMonth(months[i]!),
      text: v === null ? blank(i) : `${numberText(v)}억`,
      bar: v === null ? null : { left: v < 0 ? zero - width : zero, width, negative: v < 0 },
      latest: i === last,
    };
  });
  const after = months.slice(last + 1).map(rowMonth);
  return { rows, zero: min < 0 ? zero : null, pending: after.length ? `${after.join(" · ")} 발표 전` : null, empty: null };
}

function barPlot(context: Context, values: Values, blank: Blank): { plot: BarPlot; tips: Tip[] } {
  const last = lastIndex(values);
  // 받은 값이 하나도 없으면 15칸 그대로
  const n = last < 0 ? values.length : last + 1;
  const months = context.months.slice(0, n);
  const layout = barLayout(values.slice(0, n));
  const center = (i: number) => ((i + 0.5) / n) * 100;
  const bar = layout.bars[last];
  const v = values[last];
  const plot: BarPlot = {
    kind: "bar",
    ticks: layout.ticks.map((t) => ({ y: t.y, text: `${numberText(t.value)}억` })),
    zero: layout.zero,
    bars: layout.bars,
    cap: bar && typeof v === "number" ? { x: center(last), y: bar.negative ? bar.top + bar.height : bar.top, text: `${numberText(v)}억`, negative: bar.negative } : null,
    axis: [shortPeriod(months[0]!), shortPeriod(months[n - 1]!)],
    list: barRows(context.months, values, blank),
  };
  const tips = tipsOf({ ...context, months }, center, (i) => [{ text: typeof values[i] === "number" ? `${numberText(values[i])}억 달러` : blank(i) }], () => []);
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
  const empty = failed ? LOST : "받은 값 없음";
  const lost = (key: keyof DriversInput) => input === null || input[key] === null;
  const blankOf = (key: keyof DriversInput): Blank => {
    const latest = (input?.[key] ?? []).reduce((max, p) => (p.period > max ? p.period : max), "");
    return (i) => (lost(key) ? LOST : latest && months[i]! > latest ? "발표 전" : "값 없음");
  };
  const blank = {
    krRate: blankOf("krRate"),
    usRate: blankOf("usRate"),
    currentAccount: blankOf("currentAccount"),
    foreignPortfolio: blankOf("foreignPortfolio"),
    krCpi: blankOf("krCpi"),
    usCpi: blankOf("usCpi"),
  };
  /** 범례 — 못 받은 계열은 "받지 못함" · 보일 값이 없으면 – */
  const legendOf = (keys: (keyof DriversInput)[], values: (number | null)[]) =>
    keys.map((key, i) => `${NAME[COUNTRY[i]!]} ${lost(key) ? LOST : values[i] === null || values[i] === undefined ? NONE : `${num(values[i])}%`}`);

  /** 그래프 이름 끝의 달 — 두 나라를 같은 달로 맞췄을 때만 */
  const monthNote = (i: number) => (i < 0 ? "" : ` (${monthName(months[i]!)})`);

  // 한미 금리 차이 = 한국 − 미국 · 둘 다 있는 가장 최근 달
  const rate = [raw("krRate"), raw("usRate")].map((m) => along(months, (p) => m.get(p) ?? null));
  const [kr, us] = rate as [Values, Values];
  const both = kr.findLastIndex((v, i) => v !== null && us[i] !== null);
  const oneLost = lost("krRate") || lost("usRate");
  // 둘 다 받았으면 차이를 낸 달의 값 · 한쪽을 못 받았으면 받은 쪽의 최근 값
  const rateLegend = legendOf(["krRate", "usRate"], [kr, us].map((v) => v[oneLost ? lastIndex(v) : both] ?? null));
  const rateShared = oneLost ? -1 : both;
  const rateLine = linePlot(context, rate, [blank.krRate, blank.usRate], rateShared);
  rateLine.plot.band = bandPath(rateLine.plot.lines[0]!.at, rateLine.plot.lines[1]!.at);

  const accountRaw = raw("currentAccount");
  const account = along(months, (p) => (accountRaw.has(p) ? eok(accountRaw.get(p)!) : null));
  const accountNow = compared(months, account, accountRaw, 12, "1년 전");

  const portfolioRaw = raw("foreignPortfolio");
  const portfolio = along(months, (p) => (portfolioRaw.has(p) ? eok(portfolioRaw.get(p)!) : null));
  const portfolioNow = compared(months, portfolio, portfolioRaw, 1, "전달");

  const cpi = [raw("krCpi"), raw("usCpi")].map((m) => along(months, (p) => yearOverYear(m, p)));
  // 금리 차이와 같은 방식 — 둘 다 받았으면 두 나라 값이 모두 있는 최근 달 · 한쪽을 못 받았으면 받은 쪽의 최근 값
  const cpiBoth = cpi[0]!.findLastIndex((v, i) => v !== null && cpi[1]![i] !== null);
  const cpiLost = lost("krCpi") || lost("usCpi");
  const cpiShared = cpiLost ? -1 : cpiBoth;
  const latest = cpi.map((v) => v[cpiLost ? lastIndex(v) : cpiBoth] ?? null);
  const cpiLegend = legendOf(["krCpi", "usCpi"], latest);

  const barCard = (id: "current-account" | "foreign-portfolio", title: string, key: "currentAccount" | "foreignPortfolio", values: Values, now: ReturnType<typeof compared>): DriverCard => {
    const none = lost(key) ? LOST : empty;
    return {
      id,
      title,
      missing: lost(key),
      value: now?.value ?? null,
      unit: "억 달러",
      fact: now?.fact ?? none,
      label: `${title} ${MONTHS}개월 그래프, ${now ? `${now.month} ${now.value}억 달러` : none}`,
      series: [{ name: title, values }],
      ...barPlot(context, values, blank[key]),
    };
  };

  const cards: DriverCard[] = [
    {
      id: "rate-gap",
      title: "한미 금리 차이",
      missing: oneLost,
      value: both < 0 ? null : num(kr[both]! - us[both]!),
      unit: "%p",
      legend: rateLegend,
      label: `한미 금리 차이 ${MONTHS}개월 그래프, ${failed || (both < 0 && !oneLost) ? empty : rateLegend.join(", ")}${monthNote(rateShared)}`,
      series: rate.map((values, i) => ({ name: NAME[COUNTRY[i]!], values })),
      ...rateLine,
    },
    barCard("current-account", "경상수지", "currentAccount", account, accountNow),
    barCard("foreign-portfolio", "외국인 증권투자", "foreignPortfolio", portfolio, portfolioNow),
    {
      id: "inflation",
      title: "물가상승률",
      missing: cpiLost,
      value: latest[0] === null || latest[0] === undefined ? null : num(latest[0]),
      unit: "%",
      legend: cpiLegend,
      label: `물가상승률 ${MONTHS}개월 그래프, ${failed || (cpiBoth < 0 && !cpiLost) ? empty : cpiLegend.join(", ")}${monthNote(cpiShared)}`,
      series: cpi.map((values, i) => ({ name: NAME[COUNTRY[i]!], values })),
      ...linePlot(context, cpi, [blank.krCpi, blank.usCpi], cpiShared),
    },
  ];

  const columns: [string, Values, (v: number) => string, Blank][] = [
    ["한국 기준금리", kr, (v) => `${num(v)}%`, blank.krRate],
    ["미국 정책금리", us, (v) => `${num(v)}%`, blank.usRate],
    ["경상수지(억 달러)", account, numberText, blank.currentAccount],
    ["외국인 증권투자(억 달러)", portfolio, numberText, blank.foreignPortfolio],
    ["한국 물가상승률", cpi[0]!, (v) => `${num(v)}%`, blank.krCpi],
    ["미국 물가상승률", cpi[1]!, (v) => `${num(v)}%`, blank.usCpi],
  ];
  const table = {
    heads: ["달", ...columns.map(([head]) => head), "원/달러"],
    rows: months.map((period, i) => {
      const won = context.rates.get(period);
      return {
        month: monthTitle(period),
        cells: [...columns.map(([, values, text, none]) => (typeof values[i] === "number" ? text(values[i]) : none(i))), failed || won === undefined ? NONE : wonText(won)],
      };
    }),
  };

  return { failed, months, axis: [shortPeriod(months[0]!), shortPeriod(months.at(-1)!)], cards, table };
}
