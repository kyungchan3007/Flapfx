// 지표 수집 — 관세청 과세환율(주간) · KOSIS 소비자물가(월간 · 여행 품목) · ECOS 수입물가지수 · 거시 지표(월간)
//   요청 · 응답 읽기는 sources/* · 여기는 묶기만: 키가 없으면 건너뜀 · 실행 기록 · 어떤 실패도 던지지 않음 (환율 수집에 번지지 않게 · 작업 0163 · 0164 · 0165)
//   인증키 값은 어떤 글에도 남기지 않음 (AGENTS 규칙 6 · shared/collect/scrub)
import { kstNow, weekStartOf } from "@hav/shared/date";
import type { RunLog } from "../../db/runs";
import { type RunOutcome, withRun } from "../../shared/collect/run";
import { errorText } from "../../shared/collect/scrub";
import { fetchEcos } from "./sources/ecos";
import { ECOS_MACRO_SERIES, fetchEcosMacro } from "./sources/ecos-macro";
import { fetchKcs } from "./sources/kcs";
import { KOSIS_ITEMS, fetchKosis } from "./sources/kosis";

export type IndicatorPoint = { series: string; period: string; value: number; source: "kcs" | "kosis" | "ecos"; fetchedAt: string };

export interface IndicatorStore extends RunLog {
  /** 같은 (series, period) 는 덮어씀 */
  savePoints(rows: IndicatorPoint[]): Promise<number>;
  hasPeriod(series: string, period: string): Promise<boolean>;
}

export type IndicatorResult = { status: RunOutcome["status"] | "skipped" | "already"; rows: number; message: string | null };

type Opts = { key?: string; fetcher?: typeof fetch; now?: () => Date };

const fetcherOf = (opts: Opts) => opts.fetcher ?? ((u: Parameters<typeof fetch>[0], i?: RequestInit) => fetch(u, i));
const empty: RunOutcome = { status: "empty", rows: 0, message: "받은 항목 없음" };

/** YYYYMM 에서 months 달 전 */
const monthsBefore = (d: Date, months: number) => {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - months, 1));
  return `${t.getUTCFullYear()}${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
};

/** 과세환율 — 이미 받은 주는 호출하지 않음 */
export async function collectCustomsRates(store: IndicatorStore, opts: Opts & { today: string }): Promise<IndicatorResult> {
  const key = opts.key?.trim();
  if (!key) return { status: "skipped", rows: 0, message: "KCS_KEY 가 없어 건너뜀" };
  const now = opts.now ?? (() => new Date());
  const fail = (e: unknown): RunOutcome => ({ status: "error", rows: 0, message: errorText(e, key) });
  try {
    if (await store.hasPeriod("kcs-import:USD", weekStartOf(opts.today))) return { status: "already", rows: 0, message: null };
  } catch (e) {
    return fail(e);
  }
  return withRun(store, "kcs", now, async () => {
    const rates = await fetchKcs(key, opts.today, fetcherOf(opts));
    if (rates.length === 0) return empty;
    const fetchedAt = now().toISOString();
    const rows = await store.savePoints(rates.map((r) => ({ series: `kcs-import:${r.currency}`, period: r.appliedFrom, value: r.perUnit, source: "kcs" as const, fetchedAt })));
    return { status: "ok", rows, message: null };
  }, fail);
}

/**
 * KOSIS 소비자물가(여행 품목) — 최근 24개월을 다시 받아 덮어씀 (고침 반영 · 발표가 늦은 달 채우기)
 * 품목마다 따로 요청 · 따로 실행 기록 · 한 품목이 실패해도 다른 품목은 저장
 */
export async function collectKosis(store: IndicatorStore, opts: Opts): Promise<IndicatorResult> {
  const key = opts.key?.trim();
  if (!key) return { status: "skipped", rows: 0, message: "KOSIS_KEY 가 없어 건너뜀" };
  const now = opts.now ?? (() => new Date());
  const kst = kstNow(now());
  const end = monthsBefore(kst, 0);
  const start = monthsBefore(kst, 23); // 끝 달 포함 24개월
  let rows = 0;
  let okItems = 0;
  const errors: string[] = [];

  for (const item of KOSIS_ITEMS) {
    const r = await withRun(store, "kosis", now, async (): Promise<RunOutcome> => {
      const points = await fetchKosis(key, item, start, end, fetcherOf(opts));
      if (points.length === 0) return { status: "empty", rows: 0, message: null };
      const fetchedAt = now().toISOString();
      const saved = await store.savePoints(points.map((p) => ({ series: item.series, period: p.period, value: p.value, source: "kosis" as const, fetchedAt })));
      return { status: "ok", rows: saved, message: null };
    }, (e) => ({ status: "error", rows: 0, message: errorText(e, key) }));
    rows += r.rows;
    if (r.status === "ok") okItems++;
    if (r.status === "error") errors.push(`${item.key}: ${r.message}`);
  }
  if (okItems > 0) return { status: "ok", rows, message: errors.length > 0 ? errors.join(" · ") : null };
  if (errors.length > 0) return { status: "error", rows: 0, message: errors.join(" · ") };
  return empty;
}

/** ECOS 수입물가지수 — 요청 하나 · 최근 24개월을 다시 받아 덮어씀 */
export async function collectEcos(store: IndicatorStore, opts: Opts): Promise<IndicatorResult> {
  const key = opts.key?.trim();
  if (!key) return { status: "skipped", rows: 0, message: "ECOS_KEY 가 없어 건너뜀" };
  const now = opts.now ?? (() => new Date());
  const kst = kstNow(now());
  return withRun(store, "ecos", now, async () => {
    const points = await fetchEcos(key, monthsBefore(kst, 23), monthsBefore(kst, 0), fetcherOf(opts));
    if (points.length === 0) return empty;
    const fetchedAt = now().toISOString();
    const rows = await store.savePoints(points.map((p) => ({ series: "ecos-import-price:krw", period: p.period, value: p.value, source: "ecos" as const, fetchedAt })));
    return { status: "ok", rows, message: null };
  }, (e) => ({ status: "error", rows: 0, message: errorText(e, key) }));
}

/**
 * ECOS 거시 지표 6개 — 최근 36개월을 다시 받아 덮어씀 (작업 0535 · 0594: 화면 15개월 + 전년 대비 12개월 + 발표 지연 여유)
 * 지표마다 따로 요청 · 저장 · 실행 기록은 하나 · 한 지표가 실패해도 나머지는 저장하고 실패한 지표를 적음
 */
export async function collectEcosMacro(store: IndicatorStore, opts: Opts): Promise<IndicatorResult> {
  const key = opts.key?.trim();
  if (!key) return { status: "skipped", rows: 0, message: "ECOS_KEY 가 없어 건너뜀" };
  const now = opts.now ?? (() => new Date());
  const kst = kstNow(now());
  return withRun(store, "ecos-macro", now, async (): Promise<RunOutcome> => {
    let rows = 0;
    let okSeries = 0;
    const errors: string[] = [];
    for (const s of ECOS_MACRO_SERIES) {
      try {
        const points = await fetchEcosMacro(key, s, monthsBefore(kst, 35), monthsBefore(kst, 0), fetcherOf(opts));
        if (points.length === 0) continue;
        const fetchedAt = now().toISOString();
        rows += await store.savePoints(points.map((p) => ({ series: s.series, period: p.period, value: p.value, source: "ecos" as const, fetchedAt })));
        okSeries++;
      } catch (e) {
        errors.push(`${s.key}: ${errorText(e, key)}`);
      }
    }
    const message = errors.length > 0 ? errors.join(" · ") : null;
    if (okSeries > 0) return { status: "ok", rows, message };
    return message ? { status: "error", rows: 0, message } : empty;
  }, (e) => ({ status: "error", rows: 0, message: errorText(e, key) }));
}
