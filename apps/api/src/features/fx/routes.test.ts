import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../../shared/env";
import { app } from "../../index";

// 작업 0590 — 수집 준비물은 가짜(외부 · 저장 없음) · 마지막 수집 시각만 env.DB 에서 읽음
const fake = vi.hoisted(() => ({ fetches: 0, have: false, lastAt: null as string | null }));
vi.mock("./deps", async () => {
  const { lastFxRunAt } = await import("./store");
  return {
    fxDeps: () => ({}),
    ensureDeps: (env: Env) => ({
      store: {
        startRun: async () => ((fake.lastAt = new Date().toISOString()), 1),
        finishRun: async () => undefined,
        saveRates: async (rows: unknown[]) => rows.length,
      },
      hasSourceRates: async () => fake.have,
      fallbackDate: async () => null,
      fallbackCurrencies: async () => [],
      koreaeximKey: "k",
      ecosKey: "e",
      fetcher: async () => (fake.fetches++, new Response("", { status: 500 })),
      lastRunAt: () => lastFxRunAt(env.DB),
    }),
  };
});

const env = (extra: Partial<Env> = {}) => ({ DB: {} as D1Database, ...extra }) as Env;

describe("POST /fx/collect (관리용)", () => {
  it("ADMIN_TOKEN 이 없으면 경로가 없는 것처럼 404", async () => {
    const res = await app.request("/fx/collect", { method: "POST" }, env());
    expect(res.status).toBe(404);
  });

  it("토큰이 틀리면 401", async () => {
    const res = await app.request("/fx/collect", { method: "POST", headers: { authorization: "Bearer nope" } }, env({ ADMIN_TOKEN: "t0ken" }));
    expect(res.status).toBe(401);
  });

  it("날짜 형식이 틀리면 400 (토큰 확인 전에 입력 검증)", async () => {
    const res = await app.request("/fx/collect?date=2026-02-30", { method: "POST" }, env({ ADMIN_TOKEN: "t0ken" }));
    expect(res.status).toBe(400);
  });
});

describe("POST /fx/backfill (관리용 · 작업 0526)", () => {
  it("ADMIN_TOKEN 이 없으면 경로가 없는 것처럼 404", async () => {
    expect((await app.request("/fx/backfill", { method: "POST" }, env())).status).toBe(404);
  });
  it("토큰이 없거나 틀리면 401 (수집 · 저장에 닿기 전)", async () => {
    expect((await app.request("/fx/backfill", { method: "POST" }, env({ ADMIN_TOKEN: "t0ken" }))).status).toBe(401);
    expect((await app.request("/fx/backfill", { method: "POST", headers: { authorization: "Bearer nope" } }, env({ ADMIN_TOKEN: "t0ken" }))).status).toBe(401);
  });
});

describe("GET /fx/:currency/history 입력 검증", () => {
  it("days 범위 밖 → 400", async () => {
    expect((await app.request("/fx/USD/history?days=0", {}, env())).status).toBe(400);
    expect((await app.request("/fx/USD/history?days=5000", {}, env())).status).toBe(400);
  });
  it("통화 코드가 3글자가 아니면 400", async () => {
    expect((await app.request("/fx/US/history", {}, env())).status).toBe(400);
  });
});

describe("검사 실패 응답 모양 (ApiError 한 가지)", () => {
  it("통화 코드 · days 가 틀리면 같은 모양의 400 + 어디가 왜 틀렸는지", async () => {
    const { ApiError } = await import("@hav/shared/errors");
    for (const url of ["/fx/US/history", "/fx/USD/history?days=0", "/signal/12", "/prices/levels?base=KO"]) {
      const res = await app.request(url, {}, env());
      expect(res.status, url).toBe(400);
      const body = ApiError.parse(await res.json());
      expect(body.issues?.length, url).toBeGreaterThan(0);
    }
  });
  it("소문자 통화 코드도 받는다 (usd → USD)", async () => {
    const res = await app.request("/fx/usd/history?days=1", {}, env({ DB: { prepare: () => { throw new Error("db"); } } as unknown as D1Database }));
    expect(res.status).not.toBe(400); // 검사는 통과 · DB 는 가짜라 500
  });
});

// 작업 0590 — POST /fx/ensure-today 응답은 공통 제한으로 옮겨도 그대로
describe("POST /fx/ensure-today (작업 0590)", () => {
  const FRIDAY = "2026-10-30T06:10:00Z"; // 한국 금요일 15:10
  const TEN_MIN = 10 * 60_000;
  const db = { prepare: () => ({ first: async () => (fake.lastAt ? { at: fake.lastAt } : null) }) } as unknown as D1Database;
  const post = () => app.request("/fx/ensure-today", { method: "POST" }, env({ DB: db }));
  const at = (iso: string, agoMs?: number) => {
    vi.setSystemTime(new Date(iso));
    fake.lastAt = agoMs === undefined ? null : new Date(Date.parse(iso) - agoMs).toISOString();
  };
  const answer = async () => {
    const res = await post();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    return res.json();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(fake, { fetches: 0, have: false, lastAt: null });
  });
  afterEach(() => vi.useRealTimers());

  it.each([
    ["주말", "2026-10-31T06:00:00Z", undefined, "weekend"],
    ["11:30 전", "2026-10-30T02:00:00Z", undefined, "too-early"],
    ["20분 안", FRIDAY, TEN_MIN, "recent-run"],
    ["주말이면서 20분 안", "2026-10-31T06:00:00Z", TEN_MIN, "weekend"],
    ["11:30 전이면서 20분 안", "2026-10-30T02:00:00Z", TEN_MIN, "too-early"],
  ])("%s → 수집하지 않고 why", async (_name, now, ago, why) => {
    at(now, ago);
    expect(await answer()).toEqual({ done: false, why });
    expect(fake.fetches).toBe(0);
  });

  it("오늘 값이 있으면 수집 없이 skipped", async () => {
    at(FRIDAY);
    fake.have = true;
    expect(await answer()).toEqual({ done: true, skipped: true });
  });

  it("수집하면 출처별 상태 · 줄 수만 · 바로 다시 부르면 recent-run 이고 외부를 더 부르지 않음", async () => {
    at(FRIDAY);
    const first = await answer();
    expect(first).toEqual({ done: true, koreaexim: { status: "error", rows: 0 }, ecos: { status: "error", rows: 0 }, rebuild: expect.any(String) });
    const calls = fake.fetches;
    expect(calls).toBeGreaterThan(0);
    vi.advanceTimersByTime(1000);
    expect(await answer()).toEqual({ done: false, why: "recent-run" });
    expect(fake.fetches).toBe(calls);
  });
});
