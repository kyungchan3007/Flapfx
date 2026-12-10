// 예약 실행 — 회차별로 할 일을 고르고 차례로 돌림 · 각 작업은 runJob 으로 감싸 서로 번지지 않음
//   매달 1일 13:00 KST: 세계은행 물가 · KOSIS 소비자물가 · ECOS 수입물가지수 (동시에)
//   평일 12:00 KST: 오늘 환율(수출입은행 · 한국은행 ECOS 따로) → 과세환율 → 항공권 달력 → 월간 지표 채우기 (차례로)
//   평일 13:30 · 15:00 KST: 오늘 공식 환율이 없을 때만 다시 → 월 · 수 · 금은 그날 못 받은 항공권 공항만 다시 (작업 0467)
import { kstDate } from "@hav/shared/date";
import { collectAirfare } from "../features/airfare/collect";
import { d1AirfareStore } from "../features/airfare/store";
import type { CollectResult } from "../features/fx/collect/collect";
import { type DailyResult, dailyFx, requestRebuild } from "../features/fx/collect/daily";
import { fxDeps } from "../features/fx/deps";
import { collectCustomsRates, collectEcos, collectEcosMacro, collectKosis } from "../features/indicators/collect";
import { ECOS_MACRO_PUBLISH_DAY, ECOS_PUBLISH_DAY, KOSIS_PUBLISH_DAY, monthlyDue } from "../features/indicators/due";
import { d1IndicatorStore, recentPoints } from "../features/indicators/store";
import { collectPriceLevels } from "../features/prices/collect";
import { d1PriceStore } from "../features/prices/store";
import { runMonitor } from "../features/monitor/run";
import type { Env } from "../shared/env";
import { CRON } from "./cron";
import { levelOf, resultFields, runJob } from "./run-job";

/** 예약 수집 결과 로그 — 2026-11 수출입은행 525 조사 때 실패 시각의 기록이 부족했음 (이슈 #128) */
//   출처별(수출입은행 · ECOS)로 따로 남김 — 건너뛴 출처는 null (작업 0526)
const fxPart = (p: CollectResult | null) => (p ? { status: p.status, source: p.source, rows: p.rows, message: p.message } : null);
const fxFields = (r: DailyResult) => (r.skipped ? { skipped: true } : { date: r.date, koreaexim: fxPart(r.koreaexim), ecos: fxPart(r.ecos), rebuild: r.rebuild });

/** 환율 수집 회차 뒤 별도로 화면을 확인한다. 수집 실패가 감시 실행을 막지 않는다. */
const checkSite = (cron: string, env: Env, rebuildRequested: boolean) => runJob(cron, { done: "monitor_checked", failed: "monitor_failed" }, async () => {
  if (!env.BROWSER || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return { level: "warn", fields: { configured: false } };
  await runMonitor({ DB: env.DB, BROWSER: env.BROWSER, TELEGRAM_BOT_TOKEN: env.TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID: env.TELEGRAM_CHAT_ID }, rebuildRequested);
  return { level: "info" };
});

/**
 * 항공권 출발일 달력 — 월 · 수 · 금에만 · 그날 받은 도시는 collectAirfare 안에서 건너뜀 (작업 0234 · 새 cron 없음)
 *   받을 공항이 하나라도 빠지면 warn (작업 0467)
 *   재시도 회차: 부를 것이 없으면 로그 없음 · 새로 저장하면 사이트 다시 빌드 — 화면은 빌드 때만 읽고(AIR-07) 12:30 예약 빌드는 이미 지남
 */
const airfare = (cron: string, env: Env, retry: boolean) => runJob(cron, { done: "airfare_scheduled", failed: "airfare_scheduled_failed" }, async () => {
  const r = await collectAirfare(d1AirfareStore(env.DB), { key: env.SERPAPI_KEY, today: kstDate() });
  if (retry && (r.status === "skipped" || r.status === "already")) return null;
  const rebuild = retry && r.rows > 0 ? await requestRebuild(fxDeps(env)) : undefined;
  const missing = r.status === "error" || r.cities.some((c) => c.status !== "ok");
  return { level: missing ? "warn" : "info", fields: { status: r.status, rows: r.rows, cities: r.cities.length, message: r.message, ...(rebuild && { rebuild }) } };
});

/** 매달 1일 — 세계은행(연 단위 자료) · KOSIS · ECOS (월 단위 · 최근 24개월 다시 받기 · 작업 0164) · 서로 따로 */
function monthly(cron: string, env: Env, ctx: ExecutionContext) {
  ctx.waitUntil(runJob(cron, { done: "prices_collected", failed: "prices_collect_failed" }, async () => {
    await collectPriceLevels(d1PriceStore(env.DB));
    return { level: "info" };
  }));
  ctx.waitUntil(runJob(cron, { done: "kosis_collected", failed: "kosis_collect_failed" }, async () => {
    const r = await collectKosis(d1IndicatorStore(env.DB), { key: env.KOSIS_KEY });
    return { level: levelOf(r), fields: resultFields(r) };
  }));
  ctx.waitUntil(runJob(cron, { done: "ecos_collected", failed: "ecos_collect_failed" }, async () => {
    const r = await collectEcos(d1IndicatorStore(env.DB), { key: env.ECOS_KEY });
    return { level: levelOf(r), fields: resultFields(r) };
  }));
}

/**
 * 월간 지표(KOSIS · ECOS) — 비었거나 발표된 달보다 오래됐으면 평일 첫 회차에서 채움 (작업 0171)
 *   매달 1일 회차만 쓰면 키를 넣은 직후부터 다음 달 1일까지 비어 있었음 · 자료마다 최신 1행만 읽음(D1 읽기 하루 1행)
 */
const fillMonthly = (cron: string, env: Env, name: string, series: string, publishDay: number, collect: () => ReturnType<typeof collectKosis>) =>
  runJob(cron, { done: `${name}_backfill`, failed: `${name}_backfill_failed` }, async () => {
    const [latest] = await recentPoints(env.DB, series, 1);
    if (!monthlyDue(latest?.period ?? null, kstDate(), publishDay)) return null;
    const r = await collect();
    return { level: levelOf(r), fields: { latest: latest?.period ?? null, ...resultFields(r) } };
  });

export const scheduled: ExportedHandlerScheduledHandler<Env> = async (controller, env, ctx) => {
  const cron = controller.cron;
  if (cron === CRON.pricesMonthly) return monthly(cron, env, ctx);

  // 평일 12:00 KST — 오늘(한국 날짜) 환율 · 결과는 fetch_runs 에 · 새 값이면 사이트 다시 빌드 · 다시 하는 예약은 놓친 날만
  //   첫 예약은 수출입은행 5xx 면 30초 · 90초 뒤 다시 시도 (작업 0156) — 기다리는 동안 끝나지 않게 결과를 기다림
  const retry = cron !== CRON.fxDaily;
  let rebuildRequested = false;
  await runJob(cron, { done: "fx_scheduled", failed: "fx_scheduled_failed" }, async () => {
    const r = await dailyFx(kstDate(), retry, { ...fxDeps(env), retryDelays: [30_000, 90_000] });
    rebuildRequested = !r.skipped && r.rebuild === "requested";
    return { level: !r.skipped && (r.koreaexim?.status === "error" || r.ecos?.status === "error") ? "warn" : "info", fields: fxFields(r) };
  });
  if (retry) {
    await airfare(cron, env, true);
    return checkSite(cron, env, rebuildRequested);
  }

  // 과세환율(주간) — 첫 회차에서만 · 이미 받은 주는 건너뜀 (작업 0163)
  await runJob(cron, { done: "kcs_scheduled", failed: "kcs_scheduled_failed" }, async () => {
    const r = await collectCustomsRates(d1IndicatorStore(env.DB), { key: env.KCS_KEY, today: kstDate() });
    return { level: levelOf(r), fields: resultFields(r) };
  });
  await airfare(cron, env, false);
  await fillMonthly(cron, env, "kosis", "kosis-cpi:air-fare", KOSIS_PUBLISH_DAY, () => collectKosis(d1IndicatorStore(env.DB), { key: env.KOSIS_KEY }));
  await fillMonthly(cron, env, "ecos", "ecos-import-price:krw", ECOS_PUBLISH_DAY, () => collectEcos(d1IndicatorStore(env.DB), { key: env.ECOS_KEY }));
  // 거시 지표(작업 0535) — 가장 늦게 올라오는 경상수지의 최신 달로 판단
  await fillMonthly(cron, env, "ecos_macro", "ecos-macro:current-account", ECOS_MACRO_PUBLISH_DAY, () => collectEcosMacro(d1IndicatorStore(env.DB), { key: env.ECOS_KEY }));
  await checkSite(cron, env, rebuildRequested);
};
