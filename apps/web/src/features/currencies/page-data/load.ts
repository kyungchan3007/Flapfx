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

export async function loadDetail(code: string): Promise<DetailData> {
  const [latest, signal, history, levels, drivers] = await Promise.all([api.latest(), api.signal(code), api.history(code, 365), api.priceLevels(), code === "USD" ? loadDrivers() : undefined]);
  logFetchFailure(`통화 ${code}`, "오늘 환율", latest);
  logFetchFailure(`통화 ${code}`, "신호", signal);
  logFetchFailure(`통화 ${code}`, "1년 기록", history);
  const rate = latest.ok ? (latest.data.rates.find((r) => r.currency === code) ?? null) : null;
  return { code, rate, signal, history, levels: levels.ok ? levels.data : null, problem: latest.ok ? null : latest.reason, drivers };
}
