// 12월 동남아 엽서 · 안내판 값 (작업 0436) — 순수 함수 · 값은 홈이 빌드 때 받은 환율 · 신호 · 물가 수준에서만 · 계산 규칙은 shared/facts · 받지 못한 값은 null
import { fxGiven } from "@hav/shared/fx-schedule";
import type { PriceLevels } from "@hav/shared/prices";
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { type FactRate, type FactSignal, belowOf, factsOf } from "@/shared/facts/facts";
import { SEA_COPY } from "./sea-copy";
import { SEA_PLACES } from "./sea-places";

export type SeaBand = "낮은 편" | "보통" | "높은 편";
export type SeaRow = { code: string; city: string; tenKValue: string | null; tenKUnit: string | null; /** 한국 100 */ price: number | null; band: SeaBand | null };

/** 숫자 칸(factsOf)과 같은 구간 — 90일 중 오늘보다 높았던 날 66% 이상 낮은 편 · 33% 이상 보통 */
const bandOf = (below: number | null): SeaBand | null => (below === null ? null : below >= 66 ? "낮은 편" : below >= 33 ? "보통" : "높은 편");

export function seaRows(rates: FactRate[], signals: FactSignal[], levels: PriceLevels | null, windowDays = 90): SeaRow[] {
  return SEA_PLACES.map((p) => {
    const f = factsOf({ country: p.country, title: p.city, rates, signals, levels, windowDays });
    const level = (levels?.rows ?? []).filter((l) => l.country === p.country).sort((a, b) => b.year - a.year)[0];
    const signal = fxGiven(p.currency) ? signals.find((s) => s.currency === p.currency) : undefined;
    return { code: p.code, city: p.city, tenKValue: f.tenKValue, tenKUnit: f.tenKUnit, price: level ? Math.round(level.relative * 100) : null, band: bandOf(belowOf(signal)) };
  });
}

/** 우표에 적는 통화 코드 — 환율을 주지 않아 표에 통화가 없는 나라도 코드는 적음 */
const STAMP: Record<string, string> = { PHL: "PHP" };

export type SeaCard = SeaRow & { country: string; countryName: string; stamp: string; rateText: string | null };

export function seaCards(rates: FactRate[], signals: FactSignal[], levels: PriceLevels | null, windowDays = 90): SeaCard[] {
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

/** 글자판 칸 — 글자와 넘어가는 시각(줄 · 칸 순서대로 0.05초씩) */
export const flapLetters = (code: string, row: number): { ch: string; delay: string }[] => code.split("").map((ch, j) => ({ ch, delay: `${(row * 3 + j + 1) * 0.05}s` }));

/** 안내판의 짧은 신호 글 "낮음" · "보통" · "높음" */
export const shortBand = (band: SeaBand | null): string | null => (band === null ? null : band === "보통" ? band : band.replace("은 편", "음"));

/** 환율 날짜 "2026-12-02" → "12.02" · 모르면 빈 글 */
export function stampDate(date: string | null): string {
  const m = date?.match(/^\d{4}-?(\d{2})-?(\d{2})/);
  return m ? `${m[1]}.${m[2]}` : "";
}

/** 안내판 아래 설명 — 환율을 주지 않는 통화의 도시 이름은 목록에서 계산 */
export function boardNote(): string {
  const empty = SEA_PLACES.filter((p) => !fxGiven(p.currency)).map((p) => p.city);
  return empty.length ? `${SEA_COPY.priceNote} 환율을 받지 않는 통화(${empty.join(" · ")})는 비워 둡니다.` : SEA_COPY.priceNote;
}

/** 칩 · 검색으로 고른 뒤 읽어 줄 한 줄 */
export const announceLine = (city: string, rateText: string | null): string => `${city} · 오늘 환율 ${rateText ?? SEA_COPY.none}`;
