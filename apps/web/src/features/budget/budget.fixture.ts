// 예산 순위 고정 자료 (작업 0537) — 단위 테스트와 스토리가 같이 씀 · 값은 테스트용
import type { AirfareCalendar } from "@hav/shared/airfare";
import type { PriceLevels } from "@hav/shared/prices";

const FETCHED = "2026-12-09";
/** 가장 싼 날의 값이 price — 앞뒤에 더 비싼 날을 둠 */
export const city = (id: string, name: string, price: number | null) => ({
  id,
  city: name,
  airport: id,
  fetchedOn: FETCHED,
  days: price === null ? [] : [price + 52_000, price, price + 9_000].map((p, i) => ({ depart: `2026-12-${20 + i}`, return: `2026-12-${27 + i}`, price: p })),
});

export const CALENDAR: AirfareCalendar = {
  fetchedOn: FETCHED,
  cities: [
    city("NRT", "도쿄", 230_800),
    city("KIX", "오사카", null), // 받은 값 없음 → 숨김
    city("JFK", "뉴욕", 1_233_000),
    city("HAN", "하노이", 342_347),
    city("DAD", "다낭", 358_354),
    city("BKK", "방콕", 444_800),
    city("TPE", "타이베이", 260_000),
    city("KUL", "쿠알라룸푸르", 1_386_000),
    city("CDG", "파리", 900_000), // 물가 자료 없음 → 뺌
  ],
};

const level = (country: string, relative: number, source = "worldbank") => ({ country, year: 2025, level: 0.5, relative, source });
export const LEVELS: PriceLevels = {
  base: "KOR",
  rows: [level("JPN", 1.1), level("KOR", 1), level("MYS", 0.7), level("THA", 0.52), level("TWN", 0.79, "imf:NGDPD/PPPGDP"), level("USA", 1.6), level("VNM", 0.46)],
};
