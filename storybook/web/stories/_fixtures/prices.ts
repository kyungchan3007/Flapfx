// 여행 물가 화면 고정 자료 — 나라 물가(한국 = 100) · 나라 페이지 값은 화면과 같은 계산 함수로 (화면 확인에만 쓰는 값)
import type { PriceLevels } from "@hav/shared/prices";
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { type CountryView, countryView } from "@/features/prices/country/country-model";
import { countryTargets } from "@/features/prices/country/country-view";
import { sideEntry } from "@/features/prices/side/side-view";
import { airfare, travel } from "./flights";
import { detailOf, latestAll, signalList } from "./currencies";

// 동남아 · 일본은 싸게, 유럽 · 미주는 비싸게
const LEVEL: Record<string, number> = { JPN: 78, VNM: 41, THA: 52, PHL: 48, IDN: 40, MYS: 46, TWN: 71, CHN: 66, HKG: 104, MAC: 88, SGP: 108, USA: 128, GUM: 118, CAN: 106, MEX: 63, GBR: 134, FRA: 121, DEU: 123, ITA: 112, ESP: 104, CHE: 168, TUR: 45, AUS: 124, NZL: 112, IND: 33, ARE: 96, EGY: 29 };

export const levels: PriceLevels = {
  base: "KOR",
  rows: Object.keys(TRAVEL_COUNTRIES).map((country, i) => ({ country, year: 2025, level: (LEVEL[country] ?? 55 + ((i * 13) % 70)) / 100, relative: (LEVEL[country] ?? 55 + ((i * 13) % 70)) / 100, source: "worldbank" })),
};
export const levelsOk = { ok: true as const, data: levels };
export const signalsOk = { ok: true as const, data: signalList };

export function viewOf(code: string): CountryView {
  const currency = TRAVEL_COUNTRIES[code]?.currency ?? null;
  const rate = latestAll.rates.find((r) => r.currency === currency) ?? null;
  const sig = signalList.signals.find((s) => s.currency === currency);
  const history = rate ? detailOf(rate.currency).history.data.rates : null;
  return countryView({ code, levels, rate, history, signal: sig ? { signal: sig.signal, percentile: sig.percentile, windowDays: signalList.rule.windowDays } : null, calendar: airfare, airPoints: travel[0].points })!;
}
export const side = countryTargets(levels).map((code) => sideEntry(viewOf(code)));
