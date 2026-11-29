// 예약 시각 — wrangler.jsonc triggers.crons 와 같은 문자열 (index.test.ts 가 검사 · wrangler.jsonc 는 보호 파일)
import type { Slot } from "../features/status/status";

// fxRetry: 13:30 · 15:00 KST — 첫 예약을 놓친 날만 다시 (오늘 값이 있으면 그냥 끝 · 작업 0094)
export const CRON = { fxDaily: "0 3 * * MON-FRI", fxRetry1: "30 4 * * MON-FRI", fxRetry2: "0 6 * * MON-FRI", pricesMonthly: "0 4 1 * *" } as const;

/** 사이트 상태 화면이 보여 주는 평일 환율 회차 (작업 0105) */
export const FX_SLOTS: Slot[] = [
  { cron: CRON.fxDaily, kind: "collect" },
  { cron: CRON.fxRetry1, kind: "retry" },
  { cron: CRON.fxRetry2, kind: "retry" },
];
