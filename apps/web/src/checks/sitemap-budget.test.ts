// 작업 0539 (#743) — sitemap 의 예산 페이지 갱신일 = 항공권 달력 받은 날 (/flights 와 같음 · 받지 못하면 넣지 않음)
import { beforeEach, describe, expect, it, vi } from "vitest";

const { airfareCalendar, latest } = vi.hoisted(() => ({ airfareCalendar: vi.fn(), latest: vi.fn() }));
vi.mock("@hav/shared/api", () => ({ api: { latest, airfareCalendar } }));
vi.mock("@/features/prices/country/load", () => ({ loadTargets: async () => [] }));

import sitemap from "../app/sitemap";

const dateOf = async (path: string) => (await sitemap()).find((e) => e.url.endsWith(path))?.lastModified;

beforeEach(() => {
  latest.mockReset().mockResolvedValue({ ok: true, data: { rates: [{ currency: "USD", date: "2026-12-10" }] } });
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

// 작업 0619 — 대표 주소가 따로 있는 /budget · /currencies 는 사이트맵에서 뺌 (대표 주소만 남음)
describe("sitemap 대표 주소", () => {
  const paths = async () => (await sitemap()).map((e) => new URL(e.url).pathname);

  it("/budget · /currencies 는 없고 /budget/100 · /currencies/USD 는 있음 · /flights 날짜는 그대로", async () => {
    const all = await paths();
    expect(all).not.toContain("/budget");
    expect(all).not.toContain("/currencies");
    expect(all).toEqual(expect.arrayContaining(["/budget/100", "/currencies/USD", "/flights", "/prices"]));
    expect(await dateOf("/flights")).toBe("2026-12-09");
  });
  const usd = async () => (await sitemap()).filter((e) => new URL(e.url).pathname === "/currencies/USD");

  it.each([
    ["환율 요청 실패", { ok: false, reason: "down" }],
    ["환율 빈 목록", { ok: true, data: { rates: [] } }],
  ])("%s — 대표 주소 /currencies/USD 는 한 번 있고 날짜 없음", async (_name, answer) => {
    latest.mockResolvedValue(answer);
    const found = await usd();
    expect(found).toHaveLength(1);
    expect(found[0]).not.toHaveProperty("lastModified");
  });
  it("환율이 있으면 /currencies/USD 는 한 번만 · 날짜는 환율 기준일", async () => {
    const found = await usd();
    expect(found).toHaveLength(1);
    expect(found[0].lastModified).toBe("2026-12-10");
  });
  it("항공권 자료가 없으면 /flights 에 날짜를 넣지 않음", async () => {
    for (const answer of [{ ok: false, reason: "down" }, { ok: true, data: { fetchedOn: null, cities: [] } }]) {
      airfareCalendar.mockResolvedValue(answer);
      const entry = (await sitemap()).find((e) => e.url.endsWith("/flights"))!;
      expect(entry).toBeDefined();
      expect(entry).not.toHaveProperty("lastModified");
    }
  });
});
