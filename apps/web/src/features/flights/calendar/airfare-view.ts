// 항공권 출발일 달력 화면용 계산 (작업 0234) — 도시 한 곳의 날짜 칸 · 요일 막대 · 문장 (순수 함수)
//   값은 모두 @/shared/airfare/airfare 의 계산 · 여기서는 화면 모양으로만 바꿈 · 받지 못한 값은 만들지 않음
import type { AirfareCity } from "@hav/shared/airfare";
import { spokenName } from "@hav/ui/lib/text/spoken-name";
import { type Day, WEEKDAYS, bestSubline, cheapestDay, formatDay, headline, pickedSubline, priceTier, priciestDay, summaryFacts, weekdayAverages, weekdayLabel } from "@/shared/airfare/airfare";

/** 도착 공항 → 국기 나라 코드 (ISO 3166) */
export const AIRPORT_FLAG: Record<string, string> = { NRT: "JP", KIX: "JP", BKK: "TH", CDG: "FR", DAD: "VN", SIN: "SG", JFK: "US", LHR: "GB", CEB: "PH", DPS: "ID", KUL: "MY", HKT: "TH", CNX: "TH", HAN: "VN", SGN: "VN", CXR: "VN", FUK: "JP", HKG: "HK", TPE: "TW", PVG: "CN" };

/** 새 달 첫 줄 표시 — 그 달 1일이면 "1월" · 아니면 null */
export const monthMark = (iso: string): string | null => (iso.slice(8, 10) === "01" ? `${Number(iso.slice(5, 7))}월` : null);

export const manWon = (price: number) => (price / 10000).toFixed(1);
export const won = (price: number) => `${Math.round(price).toLocaleString("ko-KR")}원`;
/** "12.29(화)" — 탑승권 출발 · 돌아옴 */
export const dotDay = (iso: string) => `${iso.slice(5, 7)}.${iso.slice(8, 10)}(${weekdayLabel(iso)})`;

export type DayCell = { day: Day; index: number; weekday: string; dateNumber: number; tier: "low" | "mid" | "high"; best: boolean; sat: boolean; sun: boolean; label: string; /** 새 달이 시작되는 칸(1일)만 "1월" · 나머지 null (휴대폰 세로 달력 줄 앞에 붙임) */ month: string | null; /** 휴대폰 세로 달력 막대 길이 % — 같은 쪽(7일)에서 가장 비싼 날 대비 */ bar: number };

/** 휴대폰 세로 달력은 7일씩 한 쪽 */
export const PAGE_ROWS = 7;

export type CityView = {
  cells: DayCell[];
  bestIndex: number;
  best: Day;
  worst: Day;
  weekBars: { label: string; average: number | null; percent: number; min: boolean }[];
  facts: NonNullable<ReturnType<typeof summaryFacts>>;
  head: string;
};

/** 날이 하나도 없으면 null (그 도시는 화면에서 뺌) */
export function cityView(city: AirfareCity): CityView | null {
  const best = cheapestDay(city.days);
  const worst = priciestDay(city.days);
  const facts = summaryFacts(city.days);
  if (!best || !worst || !facts) return null;
  const pageMax = (index: number) => Math.max(...city.days.slice(Math.floor(index / PAGE_ROWS) * PAGE_ROWS, Math.floor(index / PAGE_ROWS) * PAGE_ROWS + PAGE_ROWS).map((d) => d.price));
  const cells = city.days.map((day, index): DayCell => {
    const w = new Date(`${day.depart}T00:00:00Z`).getUTCDay(); // 0=일
    return {
      day,
      index,
      weekday: index === 0 ? "오늘" : weekdayLabel(day.depart),
      dateNumber: Number(day.depart.slice(8, 10)),
      tier: priceTier(day.price, city.days),
      best: day === best,
      sat: w === 6,
      sun: w === 0,
      month: monthMark(day.depart),
      bar: Math.round((day.price / pageMax(index)) * 100),
      label: spokenName(
        [index === 0 ? "오늘" : weekdayLabel(day.depart), String(Number(day.depart.slice(8, 10))), manWon(day.price)],
        `${formatDay(day.depart)} 출발 ${won(day.price)}`,
        day === best ? "가장 저렴한 날" : null,
      ),
    };
  });
  const avg = weekdayAverages(city.days);
  const present = avg.filter((v): v is number => v !== null);
  const lo = Math.min(...present);
  const hi = Math.max(...present);
  const weekBars = avg.map((v, i) => ({
    label: WEEKDAYS[i],
    average: v,
    percent: v === null ? 0 : hi === lo ? 60 : Math.round((10000 * v) / hi) / 100, // 소수 둘째 자리로 맞춤(작업 0433: 가장 긴 막대가 부동소수 오차로 99.99999999999999 → translateX(-1.4e-14%) 가 되어 style 글에 지수 표기가 섞였음) · 막대 길이 = 그 요일 평균 ÷ 가장 비싼 요일 평균 (작업 0290 · 값이 없으면 0 · 하나뿐이거나 모두 같으면 60 은 그대로)
    min: v !== null && v === lo,
  }));
  return { cells, bestIndex: cells.findIndex((c) => c.best), best, worst, weekBars, facts, head: headline(city.city, best) };
}

/** 탑승권 아래 풀이 한 줄 — 가장 싼 날이면 가장 비싼 날과 비교 · 고른 날이면 가장 싼 날과 비교 */
export function subline(view: CityView, selIndex: number): string {
  const picked = view.cells[selIndex]?.day ?? view.best;
  return picked === view.best ? bestSubline(view.best, view.worst) : pickedSubline(picked, view.best);
}

/** 휴대폰 범위 글 "12월 6일 ~ 12일" · 달이 다르면 "12월 28일 ~ 1월 3일" */
export function rangeShort(a: string, b: string): string {
  const [ma, da, mb, db] = [Number(a.slice(5, 7)), Number(a.slice(8, 10)), Number(b.slice(5, 7)), Number(b.slice(8, 10))];
  return ma === mb ? `${ma}월 ${da}일 ~ ${db}일` : `${ma}월 ${da}일 ~ ${mb}월 ${db}일`;
}

/** 휴대폰 탑승권 아래 한 줄 — "12월 6일(일) 47.2만 · 최저보다 +19.1만" (최저 날이면 "· 최저") */
export function sublineShort(view: CityView, selIndex: number): string {
  const picked = view.cells[selIndex]?.day ?? view.best;
  const gap = picked === view.best ? "최저" : `최저보다 +${manWon(picked.price - view.best.price)}만`;
  return `${formatDay(picked.depart)} ${manWon(picked.price)}만 · ${gap}`;
}

/** 휴대폰 달력 위 제목 — 작은 줄 "도쿄 · 가장 저렴한 출발" (큰 줄은 날짜) */
export const headSmall = (cityName: string): string => `${cityName} · 가장 저렴한 출발`;

/** 날짜 띠 위 범위 글 "11월 20일 ~ 12월 3일 출발" */
export function rangeText(a: string, b: string): string {
  const md = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;
  return `${md(a)} ~ ${md(b)} 출발`;
}

/** 화면에 그릴 도시 — 값이 모자라 보기를 못 만든 도시는 뺌 (작업 0312 에 airfare-calendar.tsx 에서 옮김) */
export const calendarItems = (calendar: { cities: AirfareCity[] } | null) =>
  (calendar?.cities ?? []).flatMap((c) => {
    const view = cityView(c);
    return view ? [{ city: c, view }] : [];
  });

/** 숫자 · 금액(예: "(685,748원)" · "27.5만 원" · "2.5배")은 줄 중간에서 쪼개지지 않게 — keep 인 조각을 한 덩어리로 */
export const noBreakParts = (text: string) => text.split(/(\(?[\d,.]+(?:만 원|원|배)\)?)/).map((part, i) => ({ part, keep: i % 2 === 1 }));

/** 머리 글 — 날짜(굵게) 앞 · 날짜 · 뒤 */
export function headParts(head: string): [string, string, string] {
  const [a = "", b = "", c = ""] = head.split(/(\d+월 \d+일\([월화수목금토일]\))/);
  return [a, b, c];
}

/** 도시 칩에 넘기는 값 — 화면 순서의 도시 · 공항 코드 · 이름 */
export function chipProps(items: { city: { airport: string; city: string } }[]) {
  const cities = items.map(({ city }) => ({ airport: city.airport, city: city.city }));
  return { cities, airports: cities.map((c) => c.airport), names: Object.fromEntries(cities.map((c) => [c.airport, c.city])) };
}

export type TopDay = { index: number; rank: number; /** "12/2(수)" */ date: string; /** "26.8만" */ price: string; /** "1 12/2(수) 26.8만 · 1위 12월 2일 출발 267,600원" */ name: string; depart: string };

/** 받은 날 중 가격이 낮은 순 n 일 (작업 0439) — 같은 가격은 이른 날짜 먼저 · 날이 모자라면 있는 만큼 · index 는 days 안 자리 */
export function topDays(days: Day[], n = 3): TopDay[] {
  return days
    .map((day, index) => ({ day, index }))
    .sort((a, b) => a.day.price - b.day.price || a.day.depart.localeCompare(b.day.depart))
    .slice(0, n)
    .map(({ day, index }, i) => {
      const date = `${Number(day.depart.slice(5, 7))}/${Number(day.depart.slice(8, 10))}(${weekdayLabel(day.depart)})`;
      const price = `${manWon(day.price)}만`;
      const name = spokenName([String(i + 1), date, price], `${i + 1}위 ${formatDay(day.depart).replace(/\(.\)$/, "")} 출발 ${won(day.price)}`);
      return { index, rank: i + 1, date, price, name, depart: day.depart };
    });
}

/** 범례 견본 셋의 숫자(만 원 한 자리) — best 최저가 · low 싼 편 칸 중 최저가보다 큰 첫 값 · high 비싼 편 칸의 최고가 · 그런 칸이 없으면 null (지어내지 않음) */
export function legendSamples(days: Day[]): { best: string | null; low: string | null; high: string | null } {
  const best = cheapestDay(days)?.price;
  const low = days.filter((d) => priceTier(d.price, days) === "low" && d.price > (best ?? 0)).map((d) => d.price);
  const high = days.filter((d) => priceTier(d.price, days) === "high").map((d) => d.price);
  return {
    best: best === undefined ? null : manWon(best),
    low: low.length ? manWon(Math.min(...low)) : null,
    high: high.length ? manWon(Math.max(...high)) : null,
  };
}

/** 범례 견본 순서 · 이름 */
export const LEGEND = [
  { kind: "best", name: "가장 저렴한 날", short: "최저" },
  { kind: "low", name: "싼 편", short: "싼 편" },
  { kind: "high", name: "비싼 편", short: "비싼 편" },
] as const;

/** 날짜 칸 className — 토 · 일만 표시 */
export const dayClass = (c: { sat: boolean; sun: boolean }) => ["af-d", c.sat && "sat", c.sun && "sun"].filter(Boolean).join(" ");
