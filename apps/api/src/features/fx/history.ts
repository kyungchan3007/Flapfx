// 기록 응답 만들기 — 하루 줄을 주 · 달 구간으로 묶음 (작업 0591) · 계산은 @hav/shared 의 fxBuckets 한 곳
import { fxBuckets } from "@hav/shared/currency";
import type { FxHistoryBuckets } from "@hav/shared/fx";

export function historyBuckets(currency: string, since: string, res: "week" | "month", rows: { date: string; baseRate: number; unit: number }[]): FxHistoryBuckets {
  const newest = rows.reduce<(typeof rows)[number] | null>((m, r) => (m && m.date > r.date ? m : r), null);
  return { currency, since, res, last: newest && { date: newest.date, value: newest.baseRate / newest.unit }, points: fxBuckets(rows, res) };
}
