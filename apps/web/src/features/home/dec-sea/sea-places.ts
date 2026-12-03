// 12월 동남아 여섯 도시 (작업 0436) — 순서는 안내판 줄 순서 · 통화는 여행지 나라 표(TRAVEL_COUNTRIES) 그대로
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";

export type SeaPlace = { code: string; city: string; country: string; currency: string | null };

const place = (code: string, city: string, country: string): SeaPlace => ({ code, city, country, currency: TRAVEL_COUNTRIES[country]?.currency ?? null });

export const SEA_PLACES: SeaPlace[] = [place("BKK", "방콕", "THA"), place("DAD", "다낭", "VNM"), place("DPS", "발리", "IDN"), place("KUL", "쿠알라룸푸르", "MYS"), place("CEB", "세부", "PHL"), place("SIN", "싱가포르", "SGP")];

/** 칩 네 개 */
export const SEA_CHIPS = ["방콕", "다낭", "세부", "발리"];
