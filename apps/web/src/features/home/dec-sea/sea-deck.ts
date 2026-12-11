// 12월 동남아 엽서 묶음의 덱 구성 (작업 0436) — 탑승권과 같은 넘김(use-hero-deck)에 여섯 도시를 넣음 · 자동 넘김 없음(칩 · 검색으로만)
import { type DestinationHit, searchDestinations } from "@/shared/trip/destination-search";
import { TRAVEL_CITIES, TRAVEL_COUNTRIES } from "@hav/shared/travel";
import type { DeckConfig } from "../hero/use-hero-deck";
import { SEA_CHIPS, SEA_COUNTRIES, SEA_PLACES, type SeaPlace } from "./sea-places";

const hitOf = (p: SeaPlace): DestinationHit => ({ country: p.country, city: p.city, label: `${TRAVEL_COUNTRIES[p.country]?.name ?? ""} ${p.city}` });
const placeOf = (hit: DestinationHit) => SEA_PLACES.find((p) => p.country === hit.country && p.city === hit.city);

export const isSeaHit = (hit: DestinationHit): boolean => SEA_COUNTRIES.includes(hit.country) && (TRAVEL_CITIES[hit.country]?.includes(hit.city) ?? false);

const ALL_HITS: DestinationHit[] = SEA_COUNTRIES.flatMap((country) => (TRAVEL_CITIES[country] ?? []).map((city) => ({ country, city, label: `${TRAVEL_COUNTRIES[country]?.name ?? ""} ${city}` })));

/** 입력칸 제안 — "동남아" 는 전부 · 그 밖의 말은 여행지 검색 결과 중 동남아만 */
export function seaHits(query: string): DestinationHit[] {
  const q = query.trim();
  if (q === "동남아" || q === "동남아시아") return ALL_HITS;
  return searchDestinations(q, Number.MAX_SAFE_INTEGER).filter(isSeaHit);
}
export const seaChips = (): DestinationHit[] => SEA_CHIPS.flatMap((city) => SEA_PLACES.filter((p) => p.city === city).map(hitOf));

/** 처음 맨 앞은 방콕 · 뒤에 다낭 · 세부 (시안) */
const START = ["BKK", "DAD", "CEB", "DPS", "CXR", "SIN"];

export const SEA_DECK: DeckConfig = {
  start: START,
  // 엽서 없는 도시는 같은 나라 엽서 · 같은 나라 엽서가 없으면 ""(덱은 움직이지 않음)
  idOf: (hit) => (placeOf(hit) ?? SEA_PLACES.find((p) => p.country === hit.country))?.code ?? "",
  hitOf: (id) => {
    const p = SEA_PLACES.find((x) => x.code === id);
    return p ? hitOf(p) : null;
  },
  accepts: isSeaHit,
  auto: false,
};
