// 환율 한 줄 — 출처가 달라도 D1 에 넣기 전엔 이 모양으로 맞춘다 (schema.ts fxRates 와 같은 칸)
export type RateRow = {
  date: string; // 기준일 YYYY-MM-DD
  currency: string; // ISO 4217
  unit: number; // 고시 단위 (엔 · 루피아 100)
  baseRate: number; // unit 당 원
  ttb: number | null;
  tts: number | null;
  source: "koreaexim" | "ecos" | "frankfurter";
  fetchedAt: string;
};

