// 12월 동남아 여섯 도시 (작업 0436) — 순서는 안내판 줄 순서 · 통화는 여행지 나라 표(TRAVEL_COUNTRIES) 그대로
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";

export type SeaPlace = { code: string; city: string; country: string; currency: string | null };

const place = (code: string, city: string, country: string): SeaPlace => ({ code, city, country, currency: TRAVEL_COUNTRIES[country]?.currency ?? null });

export const SEA_PLACES: SeaPlace[] = [place("BKK", "방콕", "THA"), place("DAD", "다낭", "VNM"), place("DPS", "발리", "IDN"), place("KUL", "쿠알라룸푸르", "MYS"), place("CEB", "세부", "PHL"), place("SIN", "싱가포르", "SGP")];

/** 칩 네 개 */
export const SEA_CHIPS = ["방콕", "다낭", "세부", "발리"];

/** 동남아 나라 — 검색 목록 순서(시안) · 도시는 여행지 도시 표(TRAVEL_CITIES) */
export const SEA_COUNTRIES = ["THA", "VNM", "PHL", "IDN", "MYS", "SGP", "KHM", "LAO"];

/** 확실한 공항 코드만 — 파타야 · 보라카이 · 씨엠립 · 프놈펜은 확인 전이라 넣지 않음 (작업 0437 · 지어내지 않음) */
const AIRPORTS: Record<string, string> = { 방콕: "BKK", 치앙마이: "CNX", 푸껫: "HKT", 다낭: "DAD", 하노이: "HAN", 호찌민: "SGN", 나트랑: "CXR", 푸꾸옥: "PQC", 쿠알라룸푸르: "KUL", 코타키나발루: "BKI", 발리: "DPS", 자카르타: "CGK", 세부: "CEB", 마닐라: "MNL", 싱가포르: "SIN", 비엔티안: "VTE", 루앙프라방: "LPQ" };
export const seaAirport = (city: string): string | null => AIRPORTS[city] ?? null;
