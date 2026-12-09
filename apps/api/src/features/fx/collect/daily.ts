// 평일 환율 예약 실행 — 수집 · 놓친 날 다시 · 수집되면 사이트 다시 빌드 (작업 0094)
//   2026-10-30 12:00 KST 예약 수집이 아예 돌지 않음 (02:56 UTC 에 Worker 를 배포 — 예약 바뀜이 퍼지는 동안 놓친 것으로 봄)
//   → 13:30 · 15:00 KST 에 "오늘 값이 없으면" 다시 수집 · 이미 있으면 아무것도 안 함 (D1 한 줄 읽기)
//   → 새 값을 저장하면 Pages 배포 훅을 바로 부름 — GitHub 예약(rebuild-site)은 몇 시간씩 늦어서 예비로만
//   작업 0526: 수출입은행 · 한국은행 ECOS 를 따로 받음 — 출처마다 있는지 보고 빠진 쪽만 다시 받음 · 한쪽 실패가 다른 쪽을 막지 않음
import { kstNow } from "@hav/shared/date";
import { type CollectResult, type RateStore, collectDay, collectEcosDay } from "./collect";

export type DailyDeps = {
  store: RateStore;
  /** 그 날짜(한국 날짜)에 그 출처 값이 이미 저장됐는지 — 출처마다 따로 판정 (예비 값만 있으면 공식 출처는 "없음" · 작업 0121 · 0526) */
  hasSourceRates: (date: string, source: "koreaexim" | "ecos" | "frankfurter") => Promise<boolean>;
  koreaeximKey?: string;
  /** 한국은행 ECOS 인증키 — 베트남 동 · 필리핀 페소 · 대만 달러 (작업 0526) */
  ecosKey?: string;
  /** Cloudflare Pages 배포 훅 주소 — 없으면 다시 빌드 안 함 */
  deployHook?: string;
  fetcher?: typeof fetch;
  now?: () => Date;
  /** 첫 예약에서 5xx 일 때 다시 시도할 간격(ms) — 없으면 한 번만 (작업 0156) */
  retryDelays?: number[];
  sleep?: (ms: number) => Promise<void>;
};

/** 출처별 결과 — 건너뛴 출처(이미 값이 있음)는 null */
export type DailyResult = { skipped: true } | { skipped: false; date: string; koreaexim: CollectResult | null; ecos: CollectResult | null; rebuild: RebuildResult | "not-needed" };

export type RebuildResult = "requested" | "no-hook" | "failed";

/** 사이트 다시 빌드 요청 (Pages 배포 훅) — 환율 · 항공권이 같이 씀 (작업 0467) · 던지지 않음 */
export async function requestRebuild(deps: Pick<DailyDeps, "deployHook" | "fetcher">): Promise<RebuildResult> {
  if (!deps.deployHook) return "no-hook";
  try {
    const res = await (deps.fetcher ?? fetch)(deps.deployHook, { method: "POST" });
    return res.ok ? "requested" : "failed";
  } catch {
    return "failed";
  }
}

/** 이 날의 마지막 메우기가 도는 시각 이후(한국 17:30) — 그때까지 ECOS 값이 없으면 마지막 실패로 봄 (ensure-fx 가 17:40 까지 30분마다) */
const ECOS_LAST_MINUTE = 17 * 60 + 30;

/** 한 출처의 수집이 던져도 다른 출처는 계속 — 던진 것은 오류 결과로 바꿈 (D1 오류 글에는 키가 없음) */
async function guarded(date: string, source: string, run: () => Promise<CollectResult>): Promise<CollectResult> {
  try {
    return await run();
  } catch (e) {
    return { date, status: "error", source, rows: 0, message: e instanceof Error ? e.message : String(e) };
  }
}

/**
 * retry=true(다시 하는 예약)는 출처마다 오늘 공식 값이 있으면 그 출처는 건너뜀 · 둘 다 있으면 통째로 건너뜀
 * 첫 예약은 항상 둘 다 수집 (공식 값이 예비 값을 덮게 FX-05) · ECOS 예비는 쓰지 않음
 * 예비 값만 있어도 건너뛰던 것 고침 — 12:00 한 번 실패하면 그날은 예비로 끝났음 (2026-11-02 ~ 05 · 작업 0121)
 * ECOS 예비(세 통화): 다시 하는 예약이 한국 17:30 이후이고 그날 수출입은행 공식 값은 있는데 ECOS 값만 없을 때 — 수출입은행 값이 없는 날은 공휴일일 수 있어 채우지 않음 (작업 0526)
 */
export async function dailyFx(date: string, retry: boolean, deps: DailyDeps): Promise<DailyResult> {
  const hasKoreaexim = retry && (await deps.hasSourceRates(date, "koreaexim"));
  const hasEcos = retry && (await deps.hasSourceRates(date, "ecos"));
  if (hasKoreaexim && hasEcos) return { skipped: true };
  const retryDelays = retry ? [] : deps.retryDelays;

  let koreaexim: CollectResult | null = null;
  if (!hasKoreaexim) {
    // 이미 예비 값이 있으면 다시 시도가 실패해도 예비를 또 받지 않음 · 그때는 값이 안 바뀌어 다시 빌드도 없음
    const had = retry && (await deps.hasSourceRates(date, "frankfurter"));
    koreaexim = await guarded(date, "koreaexim", () => collectDay(deps.store, date, { koreaeximKey: deps.koreaeximKey, fetcher: deps.fetcher, now: deps.now, fallback: !had, retryDelays, sleep: deps.sleep }));
  }

  let ecos: CollectResult | null = null;
  if (!hasEcos) {
    const k = kstNow(deps.now?.() ?? new Date());
    const late = k.getUTCHours() * 60 + k.getUTCMinutes() >= ECOS_LAST_MINUTE;
    const koreaeximOfficial = hasKoreaexim || (koreaexim?.status === "ok" && koreaexim.source === "koreaexim");
    ecos = await guarded(date, "ecos-fx", () => collectEcosDay(deps.store, date, { ecosKey: deps.ecosKey, fetcher: deps.fetcher, now: deps.now, fallback: retry && late && koreaeximOfficial, retryDelays, sleep: deps.sleep }));
  }

  const saved = [koreaexim, ecos].some((r) => r?.status === "ok" && r.rows > 0);
  return { skipped: false, date, koreaexim, ecos, rebuild: saved ? await requestRebuild(deps) : "not-needed" };
}
