// 환율 수집에 넘길 준비물 — 예약 실행(scheduled) · 오늘 값 메우기(POST /fx/ensure-today)가 같이 씀 (작업 0404)
import type { Env } from "../../shared/env";
import type { DailyDeps } from "./collect/daily";
import { d1RateStore, fallbackDate, hasOfficialRates, hasRates, lastFxRunAt } from "./store";

export function fxDeps(env: Env): DailyDeps {
  const db = env.DB;
  return {
    store: d1RateStore(db),
    hasRates: (date) => hasRates(db, date),
    hasOfficialRates: (date) => hasOfficialRates(db, date),
    koreaeximKey: env.KOREAEXIM_KEY,
    deployHook: env.PAGES_DEPLOY_HOOK,
  };
}

/** 오늘 값 메우기에만 더 필요한 것 — 지난 예비 값 날짜 · 마지막 수집 시각 */
export function ensureDeps(env: Env) {
  const db = env.DB;
  return { ...fxDeps(env), fallbackDate: (today: string) => fallbackDate(db, today), lastRunAt: () => lastFxRunAt(db) };
}
