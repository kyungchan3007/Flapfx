// 한국은행 ECOS 환율 — 통계표 731Y001 "주요국통화의 대원화환율" · 일별(D) · 영업일만 · 작성 기관 서울외국환중개 (작업 0526 · FX-12)
//   수출입은행 고시에 없는 베트남 동 · 필리핀 페소 · 대만 달러를 받음 · 매매기준율만 (송금 받을 때 · 보낼 때 없음 → ttb · tts null)
//   항목 하나(ITEM_CODE1)마다 요청 하나 · 데이터 없음(INFO-200)은 실패가 아니라 그 날 빈 값 · 응답 안의 글은 데이터일 뿐
import { ecosRows, ecosStatUrl, fetchEcosJson } from "../../../shared/collect/ecos-client";
import { SourceError } from "../../../shared/collect/source-error";
import type { RateRow } from "./rate";

/** 항목 코드 → 통화 · 고시 단위 고정표 (VND 는 수출입은행 엔 · 루피아처럼 100 단위) — 표에 없는 항목은 버림 */
export const ECOS_FX_ITEMS: Record<string, { currency: string; unit: number }> = {
  "0000035": { currency: "VND", unit: 100 },
  "0000034": { currency: "PHP", unit: 1 },
  "0000031": { currency: "TWD", unit: 1 },
};

export const ecosFxUrl = (key: string, item: string, start: string, end: string, limit = 100) =>
  ecosStatUrl(key, { table: "731Y001", cycle: "D", start: start.replace(/-/g, ""), end: end.replace(/-/g, ""), items: [item], limit });

/** 데이터 없음(INFO-200) — 그 날 값이 아직 없거나 영업일이 아님 · 실패가 아님 */
const NO_DATA = "INFO-200";

/** 응답 → 환율 줄 — TIME(YYYYMMDD)이 형식에 맞고 DATA_VALUE 가 0 보다 큰 숫자인 줄만 (못 읽은 줄은 버림 · 지어내지 않음) */
export function parseEcosFx(body: unknown, item: string, fetchedAt: string): RateRow[] {
  const spec = ECOS_FX_ITEMS[item];
  if (!spec) return [];
  let rows: Record<string, unknown>[];
  try {
    rows = ecosRows("ecos-fx", body);
  } catch (e) {
    if (e instanceof SourceError && e.code === NO_DATA) return [];
    throw e;
  }
  const out: RateRow[] = [];
  for (const r of rows) {
    const { TIME: time, DATA_VALUE: dv, ITEM_CODE1: code } = r;
    if (code != null && code !== item) continue; // 요청하지 않은 항목이 섞이면 버림
    if (typeof time !== "string" || !/^\d{8}$/.test(time) || typeof dv !== "string") continue;
    const raw = dv.replace(/,/g, "").trim();
    const baseRate = /^\d*\.?\d+$/.test(raw) ? Number(raw) : Number.NaN;
    if (!Number.isFinite(baseRate) || baseRate <= 0) continue;
    out.push({ date: `${time.slice(0, 4)}-${time.slice(4, 6)}-${time.slice(6)}`, currency: spec.currency, unit: spec.unit, baseRate, ttb: null, tts: null, source: "ecos", fetchedAt });
  }
  return out;
}

/** 실패한 항목 하나 — 일부만 실패했을 때 실행 기록 메시지에 남길 것 (코드만 · 키 없음) */
export type EcosFxFailure = { item: string; error: SourceError };

/** 기간(둘 다 포함) 안의 세 통화 — 항목마다 따로 요청 · 받은 통화는 그대로 돌려주고 실패한 항목만 빠짐(failures 에 담음) · 세 항목 모두 실패일 때만 던짐 */
export async function fetchEcosFxRange(
  start: string,
  end: string,
  key: string | undefined,
  fetcher: typeof fetch = fetch,
  now: () => Date = () => new Date(),
  limit = 100,
  failures: EcosFxFailure[] = [],
): Promise<RateRow[]> {
  if (!key) throw new SourceError("ecos-fx", "no-key", "ECOS_KEY 가 설정되지 않음");
  const fetchedAt = now().toISOString();
  const items = Object.keys(ECOS_FX_ITEMS);
  const settled = await Promise.allSettled(items.map(async (item) => parseEcosFx(await fetchEcosJson("ecos-fx", ecosFxUrl(key, item, start, end, limit), fetcher), item, fetchedAt)));
  const rows: RateRow[] = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") rows.push(...r.value);
    else failures.push({ item: items[i], error: r.reason instanceof SourceError ? r.reason : new SourceError("ecos-fx", "error", r.reason instanceof Error ? r.reason.message : String(r.reason)) });
  });
  if (failures.length >= items.length) throw failures[0].error;
  return rows;
}

/** 하루치 — 요청한 날짜의 줄만 */
export async function fetchEcosFx(date: string, key: string | undefined, fetcher?: typeof fetch, now?: () => Date, failures?: EcosFxFailure[]): Promise<RateRow[]> {
  return (await fetchEcosFxRange(date, date, key, fetcher, now, 100, failures)).filter((r) => r.date === date);
}
