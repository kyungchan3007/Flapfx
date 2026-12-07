// 여행 타이밍 화면 고정 자료 — 지수 60개월 · 환율 월평균 · 항공권 16곳 42일 (화면 확인에만 쓰는 값)
import type { AirfareCalendar } from "@hav/shared/airfare";

const month = (i: number) => `${2022 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
const SEASON = [12, 4, -6, -10, -4, 2, 18, 22, -2, -8, -14, 6];
const index = (base: number) => Array.from({ length: 59 }, (_, i) => ({ period: month(i), value: base + SEASON[i % 12] + i * 0.3 }));

export const travel = [
  { key: "air-fare", name: "국제항공료", points: index(120) },
  { key: "package-tour", name: "해외단체여행비", points: index(112) },
];
export const fxMonthly = Array.from({ length: 59 }, (_, i) => ({ period: month(i), value: 1310 + (i % 12) * 18 }));

const CITIES: [string, string][] = [
  ["NRT", "도쿄"], ["KIX", "오사카"], ["BKK", "방콕"], ["CDG", "파리"], ["DAD", "다낭"], ["SIN", "싱가포르"], ["JFK", "뉴욕"], ["LHR", "런던"],
  ["CEB", "세부"], ["DPS", "발리"], ["KUL", "쿠알라룸푸르"], ["HKT", "푸껫"], ["CNX", "치앙마이"], ["HAN", "하노이"], ["SGN", "호찌민"], ["CXR", "냐짱"],
];
const day = (i: number) => new Date(Date.UTC(2026, 11, 5 + i)).toISOString().slice(0, 10);
export const airfare: AirfareCalendar = {
  fetchedOn: "2026-12-04",
  cities: CITIES.map(([airport, city], c) => ({
    id: airport,
    city,
    airport,
    fetchedOn: "2026-12-04",
    days: Array.from({ length: 42 }, (_, i) => ({ depart: day(i), return: day(i + 7), price: 260_000 + c * 21_000 + ((i * 37) % 42) * 6_100 })),
  })),
};
