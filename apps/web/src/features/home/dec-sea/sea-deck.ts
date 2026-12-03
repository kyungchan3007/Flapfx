// 12월 동남아 엽서 묶음의 덱 구성 (작업 0436) — 탑승권과 같은 넘김(use-hero-deck)에 여섯 도시를 넣음 · 자동 넘김 없음(칩 · 검색으로만)
import type { DestinationHit } from "@hav/shared/destination-search";
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import type { DeckConfig } from "../hero/use-hero-deck";
import { SEA_CHIPS, SEA_PLACES, type SeaPlace } from "./sea-places";

const hitOf = (p: SeaPlace): DestinationHit => ({ country: p.country, city: p.city, label: `${TRAVEL_COUNTRIES[p.country]?.name ?? ""} ${p.city}` });
const placeOf = (hit: DestinationHit) => SEA_PLACES.find((p) => p.country === hit.country && p.city === hit.city);

export const isSeaHit = (hit: DestinationHit): boolean => !!placeOf(hit);
export const seaChips = (): DestinationHit[] => SEA_CHIPS.flatMap((city) => SEA_PLACES.filter((p) => p.city === city).map(hitOf));

/** 처음 맨 앞은 방콕 · 뒤에 다낭 · 세부 (시안) */
const START = ["BKK", "DAD", "CEB", "DPS", "KUL", "SIN"];

export const SEA_DECK: DeckConfig = {
  start: START,
  idOf: (hit) => placeOf(hit)?.code ?? "",
  hitOf: (id) => {
    const p = SEA_PLACES.find((x) => x.code === id);
    return p ? hitOf(p) : null;
  },
  accepts: isSeaHit,
  auto: false,
};
