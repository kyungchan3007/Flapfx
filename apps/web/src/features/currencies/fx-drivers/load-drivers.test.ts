// 작업 0536 — 지표 6개는 달러(USD) 페이지에서만 빌드 때 받음 · 받지 못하면 null
import { beforeEach, describe, expect, it, vi } from "vitest";

const { indicator } = vi.hoisted(() => ({ indicator: vi.fn() }));
vi.mock("@hav/shared/api", () => {
  const failed = async () => ({ ok: false as const, reason: "테스트" });
  return { api: { latest: failed, signal: failed, history: failed, priceLevels: failed, indicator } };
});

import { loadDetail } from "../page-data/load";

const SERIES = { krRate: "kr-base-rate", usRate: "us-policy-rate", currentAccount: "current-account", foreignPortfolio: "foreign-portfolio", krCpi: "kr-cpi", usCpi: "us-cpi" };
const points = (series: string) => [{ period: "2026-10", value: series.length }];

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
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
