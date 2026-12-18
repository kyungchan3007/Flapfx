// 예산 순위 (작업 0537 · #738) — 항공권 왕복 최저가 + 7일 체류비 합계로 싼 순 (순수)
//   항공권이 없는 도시는 숨김(AIR-01) · 물가가 없는 나라의 도시는 빼고 이름을 알림(TRV-02) · 받지 못한 숫자는 만들지 않음
import type { AirfareCalendar } from "@hav/shared/airfare";
import { numberText, wonText } from "@hav/shared/format";
import type { PriceLevels } from "@hav/shared/prices";
import { TRAVEL_CITIES, TRAVEL_COUNTRIES, budgetOf } from "@hav/shared/travel";
import { cheapestDay } from "@/shared/airfare/airfare";

export const DAYS = 7;
/** 화면이 처음 보여 주는 하루 쓰는 돈 — 입력 칸과 구조화 자료가 함께 씀 (작업 0620) */
export const DEFAULT_DAILY = 100_000;
/** 예산 칩 — slug 는 금액별 고정 페이지 주소 조각 (작업 0560 · 라우트 · 사이트맵 · 칩 링크가 함께 씀) */
export const CHIPS = [
  { text: "50만", value: 500_000, slug: "50" },
  { text: "100만", value: 1_000_000, slug: "100" },
  { text: "200만", value: 2_000_000, slug: "200" },
  { text: "300만", value: 3_000_000, slug: "300" },
];
export const budgetPath = (slug: string) => `/budget/${slug}`;
/** /budget 이 처음 보여 주는 금액 — 대표 주소도 이 금액의 페이지 (작업 0619) */
export const DEFAULT_CHIP = CHIPS[1]!;

export type BudgetRow = {
  city: string;
  nation: string;
  flag: string;
  air: number;
  stay: number;
  total: number;
  totalText: string;
  rest: string;
  over: boolean;
  rank: number | null;
  imf: boolean;
  airShare: number;
  stayShare: number;
  label: string;
};
export type BudgetRank = {
  failed: boolean;
  title: string;
  /** 첫 문장 "M월 D일 기준 N만원으로 갈 수 있는 곳 K곳" (작업 0560) — 날짜는 항공권 받은 날 중 가장 늦은 날 · 자료가 없으면 null */
  answer: string | null;
  summary: { count: string; lines: [string, string] };
  within: number;
  /** 예산 선 위치(%) — 막대와 같은 눈금 */
  line: number;
  rows: BudgetRow[];
  /** rows 를 예산 안 · 밖으로 나눈 것 */
  inside: BudgetRow[];
  outside: BudgetRow[];
  skipped: string[];
  dateLine: string;
  /** 360 미만에서 보이는 짧은 기준일 줄 */
  dateShort: string;
  /** 순위에 든 도시들이 항공권을 받은 가장 이른 날 · 가장 늦은 날 (작업 0620) · 없으면 null */
  dates: { first: string; last: string } | null;
};

const thousand = (v: number) => Math.round(v / 1000) * 1000;

/** "66만 4천원" — 천 원 단위 */
export function manText(won: number): string {
  const k = thousand(won) / 1000;
  const man = Math.floor(k / 10);
  const rest = k % 10;
  const parts = [man ? `${numberText(man)}만` : "", rest ? `${rest}천` : ""].filter(Boolean);
  return `${parts.join(" ") || "0"}원`;
}

function answerOf(fetched: string[], budget: number, within: number): string | null {
  const last = [...fetched].sort().at(-1);
  return last ? `${Number(last.slice(5, 7))}월 ${Number(last.slice(8, 10))}일 기준 ${manText(budget)}으로 갈 수 있는 곳 ${within}곳` : null;
}

type Input = { calendar: AirfareCalendar | null; levels: PriceLevels | null; budget: number; daily: number };

/** 기준일 줄(긴 것 · 짧은 것) — 화면에 보이는 도시들이 받은 날 · 도시마다 수집 주기가 달라 다르면 가장 이른 날 ~ 가장 늦은 날 */
function dateLinesOf(fetched: string[]): { dateLine: string; dateShort: string } {
  const days = [...fetched].sort();
  const first = days[0];
  const last = days.at(-1);
  const parts = (iso: string) => [Number(iso.slice(5, 7)), Number(iso.slice(8, 10))] as const;
  const dot = (iso: string) => parts(iso).join(".");
  const tail = "체류비는 어림값";
  if (!first || !last) return { dateLine: tail, dateShort: tail };
  if (first !== last) return { dateLine: `항공권 ${dot(first)} ~ ${dot(last)} 받은 값 · ${tail}`, dateShort: `항공권 ${dot(first)}~${dot(last)} · 체류비 어림` };
  const [month, day] = parts(first);
  return { dateLine: `항공권 ${month}월 ${day}일 기준 · ${tail}`, dateShort: `항공권 ${dot(first)} 기준 · 체류비 어림` };
}

export function rankBudget({ calendar, levels, budget, daily }: Input): BudgetRank {
  const title = `${manText(budget).slice(0, -1)} 원이면 어디로`;
  const cities = calendar?.cities.filter((c) => c.days.length > 0) ?? [];
  if (!levels || cities.length === 0) {
    // 못 받았다는 글은 본문에 한 번만 — 요약 카드는 빈 값
    return { failed: true, title, answer: null, summary: { count: "–", lines: ["", ""] }, within: 0, line: 0, rows: [], inside: [], outside: [], skipped: [], dateLine: "", dateShort: "", dates: null };
  }

  const skipped: string[] = [];
  /** 순위에 든 도시들이 항공권을 받은 날 */
  const fetched: string[] = [];
  const found = cities.flatMap(({ city, days, fetchedOn }) => {
    const code = Object.keys(TRAVEL_CITIES).find((iso) => TRAVEL_CITIES[iso]!.includes(city));
    const level = levels.rows.find((r) => r.country === code);
    const country = code ? TRAVEL_COUNTRIES[code] : undefined;
    if (!level || !country) {
      skipped.push(city);
      return [];
    }
    fetched.push(fetchedOn);
    const air = thousand(cheapestDay(days)!.price);
    const stay = budgetOf(daily, DAYS, level.relative, null).totalWon;
    return [{ city, nation: country.name, flag: country.flag, air, stay, total: air + stay, imf: level.source.startsWith("imf:") }];
  });
  found.sort((a, b) => a.total - b.total || a.city.localeCompare(b.city, "ko"));

  const max = Math.max(budget, ...found.map((r) => r.total));
  const share = (v: number) => (max > 0 ? (v / max) * 100 : 0);
  const rows = found.map((r, i): BudgetRow => {
    const over = r.total > budget;
    return {
      ...r,
      totalText: manText(r.total),
      rest: over ? `부족 ${manText(r.total - budget)}` : `잔여 ${manText(budget - r.total)}`,
      over,
      rank: over ? null : i + 1,
      airShare: share(r.air),
      stayShare: share(r.stay),
      label: `${r.city} 항공권 ${wonText(r.air)} · 체류비 ${wonText(r.stay)} · 합계 ${wonText(r.total)}`,
    };
  });
  const within = rows.filter((r) => !r.over).length;
  const cheapest = rows[0];
  const days = [...fetched].sort();

  return {
    failed: false,
    title,
    answer: answerOf(fetched, budget, within),
    summary: {
      count: `${within}곳`,
      lines: [`${rows.length}곳 중 예산 안`, cheapest ? `${within ? "1위" : "최저"} ${cheapest.city} ${cheapest.totalText}` : ""],
    },
    within,
    line: share(budget),
    rows,
    inside: rows.slice(0, within),
    outside: rows.slice(within),
    skipped,
    ...dateLinesOf(fetched),
    dates: days.length > 0 ? { first: days[0]!, last: days.at(-1)! } : null,
  };
}
