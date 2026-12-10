// 한국은행 ECOS 월간 거시 지표 — 환율 옆에 나란히 보여 줄 원값 (작업 0535 · docs/domain/fx-drivers.md)
//   받은 값 그대로: 음수(순유출 · 적자) · 0(정책금리)도 값 · 비었거나 숫자가 아닌 값 · 달이 아닌 시점만 버림
import { ecosRows, ecosStatUrl, fetchEcosJson } from "../../../shared/collect/ecos-client";
import type { EcosPoint } from "./ecos";

export const ECOS_MACRO_SERIES = [
  { key: "kr-base-rate", series: "ecos-macro:kr-base-rate", table: "722Y001", item: "0101000" },
  { key: "us-policy-rate", series: "ecos-macro:us-policy-rate", table: "902Y006", item: "US" },
  { key: "current-account", series: "ecos-macro:current-account", table: "301Y013", item: "000000" },
  { key: "foreign-portfolio", series: "ecos-macro:foreign-portfolio", table: "301Y013", item: "BOPF22000000" },
  { key: "kr-cpi", series: "ecos-macro:kr-cpi", table: "902Y008", item: "KR" },
  { key: "us-cpi", series: "ecos-macro:us-cpi", table: "902Y008", item: "US" },
] as const;

export function parseEcosMacro(body: unknown, item: string): EcosPoint[] {
  const out: EcosPoint[] = [];
  for (const { TIME: time, DATA_VALUE: dv, ITEM_CODE1: code } of ecosRows("ecos", body)) {
    if (code !== item || typeof time !== "string" || !/^\d{4}(0[1-9]|1[0-2])$/.test(time) || typeof dv !== "string") continue;
    const raw = dv.replace(/,/g, "").trim();
    if (!/^-?\d*\.?\d+$/.test(raw)) continue;
    out.push({ period: `${time.slice(0, 4)}-${time.slice(4)}`, value: Number(raw) });
  }
  return out;
}

/** 지표 하나 · start ~ end(YYYYMM) — 실패는 SourceError */
export async function fetchEcosMacro(key: string, s: (typeof ECOS_MACRO_SERIES)[number], start: string, end: string, fetcher: typeof fetch): Promise<EcosPoint[]> {
  const url = ecosStatUrl(key, { table: s.table, cycle: "M", start, end, items: [s.item] });
  return parseEcosMacro(await fetchEcosJson("ecos", url, fetcher), s.item);
}
