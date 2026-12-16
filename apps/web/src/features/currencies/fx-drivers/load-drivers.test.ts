// 작업 0536 — 지표 6개는 달러(USD) 페이지에서만 빌드 때 받음 · 받지 못하면 null
import { beforeEach, describe, expect, it, vi } from "vitest";

const { indicator, history } = vi.hoisted(() => ({ indicator: vi.fn(), history: vi.fn() }));
vi.mock("@hav/shared/api", () => {
  const failed = async () => ({ ok: false as const, reason: "테스트" });
  return { api: { latest: failed, signal: failed, history, priceLevels: failed, indicator } };
});

import { loadDetail } from "../page-data/load";

const SERIES = { krRate: "kr-base-rate", usRate: "us-policy-rate", currentAccount: "current-account", foreignPortfolio: "foreign-portfolio", krCpi: "kr-cpi", usCpi: "us-cpi" };
const points = (series: string) => [{ period: "2026-10", value: series.length }];

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  history.mockReset().mockImplementation(async (code: string, days: number) => ({ ok: true, data: { currency: code, days } }));
  indicator.mockReset().mockImplementation(async (series: string) => ({ ok: true, data: { series, points: points(series) } }));
});

describe("loadDetail — 환율과 함께 보는 지표", () => {
  it("USD: 6개를 27달씩 받아 이름대로 담음", async () => {
    const data = await loadDetail("USD");
    expect(indicator.mock.calls.map((c) => [c[0], c[1]]).sort()).toEqual(Object.values(SERIES).map((s) => [`ecos-macro:${s}`, 27]).sort());
    expect(data.drivers).toEqual(Object.fromEntries(Object.entries(SERIES).map(([key, s]) => [key, points(`ecos-macro:${s}`)])));
  });
  it("다른 통화: 받지 않고 drivers 가 없음", async () => {
    for (const code of ["JPY", "EUR"]) expect((await loadDetail(code)).drivers, code).toBeUndefined();
    expect(indicator).not.toHaveBeenCalled();
  });
  it("USD 에서 모두 실패하면 null", async () => {
    indicator.mockImplementation(async () => ({ ok: false, reason: "down" }));
    expect((await loadDetail("USD")).drivers).toBeNull();
  });
});

// 작업 0594 (A4) — 지표 표(15개월)의 원/달러는 365일 기록으로 모자람 → 달러만 긴 기록을 따로 받음 · 1년 그래프 · 통계 · FAQ 의 history 는 365 그대로
describe("loadDetail — 지표 표용 긴 기록", () => {
  it("USD: history 는 365일 · driverHistory 는 460일", async () => {
    const data = await loadDetail("USD");
    expect(history.mock.calls.map((c) => [c[0], c[1]]).sort((a, b) => Number(a[1]) - Number(b[1]))).toEqual([["USD", 365], ["USD", 460]]);
    expect(data.history).toEqual({ ok: true, data: { currency: "USD", days: 365 } });
    expect(data.driverHistory).toEqual({ ok: true, data: { currency: "USD", days: 460 } });
  });
  it("다른 통화: 365일 한 번만 · driverHistory 없음", async () => {
    const data = await loadDetail("JPY");
    expect(history.mock.calls.map((c) => [c[0], c[1]])).toEqual([["JPY", 365]]);
    expect(data.driverHistory).toBeUndefined();
  });
});
