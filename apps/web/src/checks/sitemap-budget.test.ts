// 작업 0539 (#743) — sitemap 의 /budget 갱신일 = 항공권 달력 받은 날 (/flights 와 같음 · 받지 못하면 넣지 않음)
import { beforeEach, describe, expect, it, vi } from "vitest";

const { airfareCalendar } = vi.hoisted(() => ({ airfareCalendar: vi.fn() }));
vi.mock("@hav/shared/api", () => ({ api: { latest: async () => ({ ok: true, data: { rates: [{ currency: "USD", date: "2026-12-10" }] } }), airfareCalendar } }));
vi.mock("@/features/prices/country/load", () => ({ loadTargets: async () => [] }));

import sitemap from "../app/sitemap";

const dateOf = async (path: string) => (await sitemap()).find((e) => e.url.endsWith(path))?.lastModified;

beforeEach(() => {
  airfareCalendar.mockReset().mockResolvedValue({ ok: true, data: { fetchedOn: "2026-12-09", cities: [] } });
});

describe("sitemap /budget", () => {
  it("갱신일은 환율 기준일이 아니라 항공권을 받은 날 · /flights 와 같음", async () => {
    expect(await dateOf("/budget")).toBe("2026-12-09");
    expect(await dateOf("/flights")).toBe("2026-12-09");
  });
  it("항공권을 못 받았거나 자료가 없으면 날짜를 넣지 않음", async () => {
    for (const answer of [{ ok: false, reason: "down" }, { ok: true, data: { fetchedOn: null, cities: [] } }]) {
      airfareCalendar.mockResolvedValue(answer);
      const entry = (await sitemap()).find((e) => e.url.endsWith("/budget"))!;
      expect(entry).toBeDefined();
      expect(entry).not.toHaveProperty("lastModified");
    }
  });
});
