// 12월 동남아 엽서 · 안내판 값 (작업 0436) — 순수 함수 · 값은 홈이 빌드 때 받은 환율 · 신호 · 물가 수준에서만 · 계산 규칙은 shared/facts · 받지 못한 값은 null
import type { AirfareCalendar } from "@hav/shared/airfare";
import type { FxRate } from "@hav/shared/fx";
import { noticeCardLine } from "@/shared/rate/notice";
import { fxGiven } from "@/shared/rate/fx-schedule";
import type { PriceLevels } from "@hav/shared/prices";
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { type FactRate, type FactSignal, belowOf, factsOf } from "@/shared/facts/facts";
import { SEA_COPY } from "./sea-copy";
import { SEA_PLACES, seaAirport } from "./sea-places";

export type SeaBand = "낮은 편" | "보통" | "높은 편";
export type SeaRow = { code: string; city: string; tenKValue: string | null; tenKUnit: string | null; /** 한국 100 */ price: number | null; band: SeaBand | null; /** 오늘 값의 출처 — 값이 없으면 null */ source: FxRate["source"] | null };

type SeaRate = FactRate & { source?: FxRate["source"] };

/** 숫자 칸(factsOf)과 같은 구간 — 90일 중 오늘보다 높았던 날 66% 이상 낮은 편 · 33% 이상 보통 */
const bandOf = (below: number | null): SeaBand | null => (below === null ? null : below >= 66 ? "낮은 편" : below >= 33 ? "보통" : "높은 편");

export function seaRows(rates: SeaRate[], signals: FactSignal[], levels: PriceLevels | null, windowDays = 90): SeaRow[] {
  return SEA_PLACES.map((p) => {
    const f = factsOf({ country: p.country, title: p.city, rates, signals, levels, windowDays });
    const level = (levels?.rows ?? []).filter((l) => l.country === p.country).sort((a, b) => b.year - a.year)[0];
    const signal = fxGiven(p.currency) ? signals.find((s) => s.currency === p.currency) : undefined;
    return { code: p.code, city: p.city, tenKValue: f.tenKValue, tenKUnit: f.tenKUnit, price: level ? Math.round(level.relative * 100) : null, band: bandOf(belowOf(signal)), source: (f.rateText !== null && rates.find((r) => r.currency === p.currency)?.source) || null };
  });
}

/** 우표에 적는 통화 코드 — 환율을 주지 않아 표에 통화가 없는 나라도 코드는 적음 */
const STAMP: Record<string, string> = { PHL: "PHP" };

export type SeaCard = SeaRow & { country: string; countryName: string; stamp: string; rateText: string | null };

export function seaCards(rates: SeaRate[], signals: FactSignal[], levels: PriceLevels | null, windowDays = 90): SeaCard[] {
  return seaRows(rates, signals, levels, windowDays).map((row) => {
    const p = SEA_PLACES.find((x) => x.code === row.code)!;
    return {
      ...row,
      country: p.country,
      countryName: TRAVEL_COUNTRIES[p.country]?.name ?? "",
      stamp: p.currency ?? STAMP[p.country] ?? "",
      rateText: factsOf({ country: p.country, title: p.city, rates, signals, levels, windowDays }).rateText,
    };
  });
}

/** 나라 코드 → 숫자 칸의 고시 기준 한 줄 (작업 0592) · 값이 없는 나라는 빠짐 */
export function seaNotices(rows: (SeaRow & { country: string })[]): Record<string, string> {
  return Object.fromEntries(rows.flatMap((r) => (r.source ? [[r.country, noticeCardLine(r.source)]] : [])));
}

/** 글자판 칸 — 글자와 넘어가는 시각(줄 · 칸 순서대로 0.05초씩) */
export const flapLetters = (code: string, row: number): { ch: string; delay: string }[] => code.split("").map((ch, j) => ({ ch, delay: `${(row * 3 + j + 1) * 0.05}s` }));

/** 안내판의 짧은 신호 글 "낮음" · "보통" · "높음" */
export const shortBand = (band: SeaBand | null): string | null => (band === null ? null : band === "보통" ? band : band.replace("은 편", "음"));

/** 환율 날짜 "2026-12-02" → "12.02" · 모르면 빈 글 */
export function stampDate(date: string | null): string {
  const m = date?.match(/^\d{4}-?(\d{2})-?(\d{2})/);
  return m ? `${m[1]}.${m[2]}` : "";
}

/** 안내판 아래 설명 — 물가 읽는 법만 · 환율이 없는 칸은 "–" 로 보여 따로 적지 않음 (작업 0490: 내부 설명 문장 삭제) */
export function boardNote(): string {
  return SEA_COPY.priceNote;
}

export type SeaFare = { price: number; depart: string };

/** 그 공항의 12월(today 가 속한 해) 출발 중 today 를 포함한 뒤의 최저 왕복 가격 — 받은 것이 없으면 null */
export function seaFare(calendar: AirfareCalendar | null, airport: string | null, today: string): SeaFare | null {
  const month = `${today.slice(0, 4)}-12-`;
  const days = (calendar?.cities ?? []).filter((c) => c.airport === airport).flatMap((c) => c.days);
  const best = days.filter((d) => d.depart.startsWith(month) && d.depart >= today).sort((a, b) => a.price - b.price || a.depart.localeCompare(b.depart))[0];
  return best ? { price: best.price, depart: best.depart } : null;
}

export type FareText = { value: string; date: string; spoken: string };

export function fareText(fare: SeaFare | null): FareText | null {
  if (!fare) return null;
  const value = `${(fare.price / 10000).toFixed(1)}만원`;
  const month = Number(fare.depart.slice(5, 7));
  const day = Number(fare.depart.slice(8, 10));
  return { value, date: `${month}/${day} 출발`, spoken: `${SEA_COPY.fare} ${value}, ${month}월 ${day}일 출발` };
}

/** 없는 값의 이름만 모은 안내 한 줄 — 받은 것이 true · 모두 있으면 null */
export function missingLine(has: { rate: boolean; price: boolean; fare: boolean }): string | null {
  const names = [!has.rate && "환율", !has.price && "물가", !has.fare && "항공권 가격"].filter((n): n is string => !!n);
  if (names.length === 0) return null;
  const josa = names.at(-1) === "물가" ? "가" : "이";
  return `${names.join(" · ")}${josa} 확인되지 않습니다.`;
}

/** 공항 코드 → 12월 항공권 글 (빌드 때 한 번 계산해 브라우저에 넘김) · 자료 없는 공항은 빠짐 */
export function seaFares(calendar: AirfareCalendar | null, today: string): Record<string, FareText> {
  return Object.fromEntries(
    (calendar?.cities ?? []).flatMap((c) => {
      const text = fareText(seaFare(calendar, c.airport, today));
      return text ? [[c.airport, text]] : [];
    }),
  );
}

export const fareOf = (fares: Record<string, FareText>, city: string): FareText | null => fares[seaAirport(city) ?? ""] ?? null;

/** 칩 · 검색으로 고른 뒤 읽어 줄 한 줄 — 없는 값 안내가 있으면 뒤에 한 번 */
export const announceLine = (city: string, rateText: string | null, note: string | null = null): string => `${city} · 오늘 환율 ${rateText ?? SEA_COPY.none}${note ? ` · ${note}` : ""}`;
