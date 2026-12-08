// 구역 스토리용 고정 환율 · 지수 — 화면 확인에만 쓰는 값
import type { FxLatest, FxRate } from "@hav/shared/fx";

export const rate = (currency: string, unit: number, baseRate: number): FxRate => ({ date: "2026-12-04", currency, unit, baseRate, ttb: baseRate * 0.99, tts: baseRate * 1.01, source: "koreaexim", fetchedAt: "2026-12-04T09:00:00Z" });

export const latest: FxLatest = { date: "2026-12-04", rates: [rate("USD", 1, 1385), rate("JPY", 100, 912), rate("EUR", 1, 1510), rate("CNH", 1, 191), rate("GBP", 1, 1750)] };

export const customs = { USD: { perUnit: 1390, weekStart: "2026-11-29" }, JPY: { perUnit: 9.1, weekStart: "2026-11-29" }, EUR: { perUnit: 1505, weekStart: "2026-11-29" } };

const month = (i: number) => `${2024 + Math.floor((i + 0) / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
export const importPrice = Array.from({ length: 34 }, (_, i) => ({ period: month(i), value: 130 + (i % 7) }));
export const usdDays = Array.from({ length: 34 }, (_, i) => ({ date: `${month(i)}-15`, unit: 1, baseRate: 1320 + (i % 9) * 8 }));
export const customsTrend = Array.from({ length: 26 }, (_, i) => ({ period: new Date(Date.UTC(2026, 5, 7 + i * 7)).toISOString().slice(0, 10), value: 1370 + (i % 5) * 6 }));
