// 작업 0591 (#836) — GET /fx/:currency/history?res=day|week|month
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../../shared/env";
import { app } from "../../index";

const row = (date: string, baseRate: number) => ({ date, unit: 1, baseRate, ttb: null, tts: null, source: "koreaexim" });
const ROWS = [row("2026-10-29", 1400), row("2026-10-30", 1420), row("2026-11-02", 1430), row("2026-11-03", 1410)];
const data = vi.hoisted(() => ({ rows: [] as unknown[] }));
vi.mock("./store", async (original) => ({ ...(await original<typeof import("./store")>()), rateHistory: async () => data.rows }));

/** 응답 캐시(api_cache) 흉내 — 키마다 글을 저장 */
const saved = new Map<string, string>();
const db = {
  prepare: (sql: string) => ({
    bind: (...args: string[]) => ({
      first: async () => (saved.has(args[0]!) ? { body: saved.get(args[0]!) } : null),
      run: async () => {
        if (sql.startsWith("insert")) saved.set(args[0]!, args[1]!);
      },
    }),
  }),
} as unknown as D1Database;
const get = (query: string) => app.request(`/fx/USD/history${query}`, {}, { DB: db } as Env);
type Body = Record<string, unknown>;
const body = async (query: string) => {
  const res = await get(query);
  expect(res.status, query).toBe(200);
  return (await res.json()) as Body;
};

beforeEach(() => {
  saved.clear();
  data.rows = ROWS;
});

describe("res 없음 · day — 바뀌기 전 응답 그대로", () => {
  it.each(["?days=365", "?days=365&res=day"])("%s", async (query) => {
    const b = await body(query);
    expect(Object.keys(b).sort()).toEqual(["currency", "rates", "since"]);
    expect(b).toMatchObject({ currency: "USD", rates: ROWS });
  });
});

describe("묶은 응답", () => {
  const last = { date: "2026-11-03", value: 1410 };

  it("월 — 평균 · 최고 · 최저 · 날 수 · 마지막 날은 별도 칸", async () => {
    const b = await body("?days=365&res=month");
    expect(b).toEqual({
      currency: "USD",
      since: expect.any(String),
      res: "month",
      last,
      points: [
        { period: "2026-10", avg: 1410, high: 1420, low: 1400, days: 2 },
        { period: "2026-11", avg: 1420, high: 1430, low: 1410, days: 2 },
      ],
    });
  });

  it("주 — 월요일 이름", async () => {
    const b = await body("?days=365&res=week");
    expect(b).toMatchObject({ res: "week", last });
    expect((b.points as { period: string }[]).map((p) => p.period)).toEqual(["2026-10-26", "2026-11-02"]);
  });

  it("기록이 없으면 last null · 빈 목록", async () => {
    data.rows = [];
    expect(await body("?days=365&res=month")).toMatchObject({ last: null, points: [] });
  });

  it("100 단위 통화의 마지막 값도 1단위당", async () => {
    data.rows = [{ ...row("2026-11-03", 940), unit: 100 }];
    expect((await body("?res=month")).last).toEqual({ date: "2026-11-03", value: 9.4 });
  });
});

describe("캐시 · 입력", () => {
  it("캐시는 단위마다 따로 · 두 번째 요청은 같은 단위의 저장 응답", async () => {
    await body("?days=365");
    await body("?days=365&res=month");
    await body("?days=365&res=week");
    expect(saved.size).toBe(3);
    const again = await get("?days=365&res=month");
    expect(again.headers.get("x-cache")).toBe("hit");
    expect(((await again.json()) as Body).res).toBe("month");
  });

  it.each(["?res=year", "?res=", "?res=MONTH"])("잘못된 res %s → 400", async (query) => {
    expect((await get(query)).status).toBe(400);
  });
});
