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

// 작업 0560 — 예산별 고정 페이지 네 주소
const AMOUNT_PATHS = ["/budget/50", "/budget/100", "/budget/200", "/budget/300"];
const amountEntries = async () => (await sitemap()).filter((e) => /\/budget\/[^/]+$/.test(e.url));

describe("sitemap /budget/<금액>", () => {
  it("50 · 100 · 200 · 300 네 주소만 · 갱신일은 항공권을 받은 날", async () => {
    const entries = await amountEntries();
    expect(entries.map((e) => new URL(e.url).pathname)).toEqual(AMOUNT_PATHS);
    expect(entries.map((e) => e.lastModified)).toEqual(AMOUNT_PATHS.map(() => "2026-12-09"));
  });
  it("항공권을 못 받으면 주소는 넣고 날짜는 넣지 않음", async () => {
    airfareCalendar.mockResolvedValue({ ok: false, reason: "down" });
    const entries = await amountEntries();
    expect(entries).toHaveLength(4);
    for (const e of entries) expect(e).not.toHaveProperty("lastModified");
  });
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
