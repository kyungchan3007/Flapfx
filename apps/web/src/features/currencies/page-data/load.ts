// 빌드 때 받기 — 통화 하나의 상세 (오늘 환율은 /fx/latest 에서 · 신호 · 1년 기록 · 달러는 함께 보는 지표 6개)
import { api } from "@hav/shared/api";
import { logFetchFailure } from "@/shared/errors/fetch-log";
import type { DetailData } from "../detail/currency-detail";
import { DRIVER_LIMIT, DRIVER_SERIES, type DriversInput } from "../fx-drivers/fx-drivers-view";

/** 지표 6개 — 못 받은 계열은 null (발표 전과 가림) · 모두 못 받으면 전체가 null */
async function loadDrivers(): Promise<DriversInput | null> {
  const got = await Promise.all(
    Object.entries(DRIVER_SERIES).map(async ([key, series]) => {
      const res = await api.indicator(series, DRIVER_LIMIT);
      logFetchFailure("통화 USD", series, res);
      return { key, res };
    }),
  );
  if (!got.some(({ res }) => res.ok)) return null;
  return Object.fromEntries(got.map(({ key, res }) => [key, res.ok ? res.data.points : null])) as DriversInput;
}

/** 지표 표의 원/달러가 덮는 일 수 — 표 첫 달(14달 전) 1일부터 오늘까지 */
const DRIVER_HISTORY_DAYS = 460;

export async function loadDetail(code: string): Promise<DetailData> {
  const usd = code === "USD";
  const [latest, signal, history, levels, drivers, driverHistory] = await Promise.all([
    api.latest(),
    api.signal(code),
    api.history(code, 365),
    api.priceLevels(),
    usd ? loadDrivers() : undefined,
    usd ? api.history(code, DRIVER_HISTORY_DAYS) : undefined,
  ]);
  logFetchFailure(`통화 ${code}`, "오늘 환율", latest);
  logFetchFailure(`통화 ${code}`, "신호", signal);
  logFetchFailure(`통화 ${code}`, "1년 기록", history);
  if (driverHistory) logFetchFailure(`통화 ${code}`, "지표 표 기록", driverHistory);
  const rate = latest.ok ? (latest.data.rates.find((r) => r.currency === code) ?? null) : null;
  return { code, rate, signal, history, levels: levels.ok ? levels.data : null, problem: latest.ok ? null : latest.reason, drivers, driverHistory };
}
