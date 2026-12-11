// IMF DataMapper — 세계은행에 없는 대만 물가 수준 (미국 = 1, 연 단위 · 작업 0534 · 키 없음)
//   NGDPD(명목 GDP, 미국 달러) ÷ PPPGDP(GDP, 국제 달러) · 한국도 같이 받아 같은 잣대끼리 비교 (TRV-03)
//   Workers 에서 User-Agent 빈 값 · 짧은 이름은 403, 이름/버전 (+주소) 는 200 (2026-12-11 임시 Worker 확인 · Workers fetch 는 스스로 붙이지 않음) · 브라우저 값도 403
import { z } from "zod";
import { type PriceLevelRow, isPlausibleLevel } from "./worldbank";

export const IMF_API = "https://www.imf.org/external/datamapper/api/v1";
export const NGDPD = "NGDPD";
export const PPPGDP = "PPPGDP";
export const IMF_SOURCE = `imf:${NGDPD}/${PPPGDP}`;
const COUNTRIES = ["TWN", "KOR"] as const;
const USER_AGENT = "flapfx-collector/1.0 (+https://flapfx.com)";

// 응답: { values: { <지표>: { <나라>: { "<연도>": 수 } } } } · values 에 "": null 칸이 함께 옴 · 쓰는 나라만 값 모양을 봄
const ByYear = z.record(z.string(), z.number().nullable());
const Body = (indicator: string) => z.looseObject({ values: z.looseObject({ [indicator]: z.looseObject({ TWN: ByYear.optional(), KOR: ByYear.optional() }) }) });

/** 지표 응답 → 대만 · 한국 → 연도 → 값 · 모양이 다르면 실패 */
export function parseImf(body: unknown, indicator: string) {
  const ok = Body(indicator).safeParse(body);
  const byCountry = ok.success ? ok.data.values[indicator] : undefined;
  if (!byCountry) throw new Error(`IMF ${indicator}: 응답 모양이 다름`);
  return byCountry;
}

/** 지난해까지만(올해 이후는 전망치) · 두 값이 다 있고 0 보다 크며 믿을 수 있는 범위일 때만 (TRV-02) */
export async function fetchImfLevels(
  years: { from: number; to: number },
  fetcher: typeof fetch = fetch,
  now: () => Date = () => new Date(),
): Promise<PriceLevelRow[]> {
  const get = async (indicator: string) => {
    const res = await fetcher(`${IMF_API}/${indicator}`, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) throw new Error(`IMF HTTP ${res.status}: ${indicator}`);
    return parseImf(await res.json(), indicator);
  };
  const [gdp, ppp] = await Promise.all([get(NGDPD), get(PPPGDP)]);
  const fetchedAt = now().toISOString();
  const rows: PriceLevelRow[] = [];
  for (const country of COUNTRIES) {
    for (let year = years.from; year < years.to; year++) {
      const n = gdp[country]?.[year];
      const p = ppp[country]?.[year];
      if (!n || !p || n < 0 || p < 0) continue;
      const level = Math.round((n / p) * 10000) / 10000;
      if (isPlausibleLevel(level)) rows.push({ country, year, level, source: IMF_SOURCE, fetchedAt });
    }
  }
  return rows;
}
