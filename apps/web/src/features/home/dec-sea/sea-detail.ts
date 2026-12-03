// 동남아 숫자 칸에서 도시마다 달라지는 것 (작업 0437) — 기준 나라 · 12월 항공권 · 없는 값 안내
import type { DestinationHit } from "@hav/shared/destination-search";
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { createElement } from "react";
import type { Facts } from "@/shared/facts/facts";
import type { PickDetail } from "../hero/hero-pick-facts";
import { SEA_COPY } from "./sea-copy";
import { SeaValue } from "./sea-value";
import { type FareText, fareOf, missingLine } from "./sea-view";

const DASH = createElement(SeaValue, { value: null });

export const seaDetail =
  (fares: Record<string, FareText>) =>
  (hit: DestinationHit, facts: Facts): PickDetail => {
    const fare = fareOf(fares, hit.city);
    return {
      basis: `${TRAVEL_COUNTRIES[hit.country]?.name ?? ""} 기준`,
      extra: { name: SEA_COPY.fare, value: fare?.value ?? null, sub: fare?.date ?? null, spoken: fare?.spoken ?? `${SEA_COPY.fare} ${SEA_COPY.none}` },
      note: missingLine({ rate: facts.rateText !== null, price: facts.priceText !== null, fare: fare !== null }),
      none: DASH,
      linkText: facts.rateText === null ? SEA_COPY.priceLink : null,
    };
  };
