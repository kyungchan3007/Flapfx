// 작업 0467 (#596) — 재시도 회차(13:30 · 15:00 KST)에서 그날 빠진 공항만 항공권을 다시 받음 · 저장되면 기존 배포 훅으로 다시 빌드 요청 · 일부 누락은 warn
//   수집 함수(collectAirfare)는 진짜를 쓰고, 저장소와 바깥 호출(fetch)만 가짜
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../features/fx/collect/daily", async (orig) => ({ ...(await orig<object>()), dailyFx: vi.fn() }));
vi.mock("../features/indicators/collect", async (orig) => ({ ...(await orig<object>()), collectEcos: vi.fn(), collectCustomsRates: vi.fn(), collectKosis: vi.fn() }));
vi.mock("../features/airfare/store", async (orig) => ({ ...(await orig<object>()), d1AirfareStore: vi.fn() }));

import raw from "../features/airfare/fixtures/serpapi-nrt.json";
import { AIRFARE_CITIES } from "../features/airfare/sources/serpapi";
import { d1AirfareStore } from "../features/airfare/store";
import { dailyFx } from "../features/fx/collect/daily";
import { collectCustomsRates, collectEcos, collectKosis } from "../features/indicators/collect";
import worker from "../index";
import { CRON } from "./cron";

type Env = Parameters<NonNullable<typeof worker.scheduled>>[1];
const KEY = "serp-secret-key-123";
const HOOK = "https://hook.example/deploy";
const env = { DB: { prepare: () => ({ bind: () => ({ all: async () => ({ results: [] }), first: async () => null, run: async () => ({}) }) }) } as unknown as D1Database, SERPAPI_KEY: KEY, PAGES_DEPLOY_HOOK: HOOK } as unknown as Env;

// 04:30 UTC = 13:30 KST
const MON = "2026-11-23T04:30:00Z";
const TUE = "2026-11-24T04:30:00Z";
const WED = "2026-11-25T04:30:00Z";
const THU = "2026-11-26T04:30:00Z";
const FRI = "2026-11-27T04:30:00Z";
const ALL = AIRFARE_CITIES.map((c) => c.airport);

let fetched: string[] = [];
let runs: { status?: string; message?: string | null }[] = [];
let serp: string[] = [];
let hooks: string[] = [];
let logs: string[] = [];
let answer: (airport: string) => Response;

const ok = () => new Response(JSON.stringify(raw), { status: 200 });
const empty = () => new Response(JSON.stringify({ prices: [] }), { status: 200 });

async function fire(cron: string, at: string) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(at));
  const waited: Promise<unknown>[] = [];
  const ctx = { waitUntil: (p: Promise<unknown>) => void waited.push(p), passThroughException: () => undefined } as unknown as ExecutionContext;
  try {
    await worker.scheduled?.({ cron, scheduledTime: new Date(at).getTime(), noRetry: () => undefined, type: "scheduled" } as ScheduledController, env, ctx);
    await Promise.all(waited);
  } finally {
    vi.useRealTimers();
  }
}
/** 항공권 예약 결과 로그 한 줄 */
const airfareLog = () => logs.map((l) => JSON.parse(l) as { level: string; event: string; status?: string; message?: string | null }).find((l) => l.event === "airfare_scheduled");

beforeEach(() => {
  fetched = [];
  runs = [];
  serp = [];
  hooks = [];
  logs = [];
  answer = ok;
  vi.restoreAllMocks();
  vi.mocked(d1AirfareStore).mockReset().mockImplementation(() => ({
    startRun: async () => runs.push({}),
    finishRun: async (id: number, r: { status: string; message: string | null }) => void Object.assign(runs[id - 1], r),
    saveDays: async (rows) => rows.length,
    fetchedToday: async () => fetched,
  }));
  vi.mocked(dailyFx).mockReset().mockResolvedValue({ skipped: true } as never);
  vi.mocked(collectCustomsRates).mockReset().mockResolvedValue({ status: "ok", rows: 0, message: null });
  vi.mocked(collectEcos).mockReset().mockResolvedValue({ status: "ok", rows: 0, message: null });
  vi.mocked(collectKosis).mockReset().mockResolvedValue({ status: "ok", rows: 0, message: null });
  for (const m of ["log", "warn", "error"] as const) vi.spyOn(console, m).mockImplementation((...a) => void logs.push(a.map(String).join(" ")));
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = new URL(String(input));
    if (url.href.startsWith(HOOK)) {
      hooks.push(url.href);
      return new Response("{}", { status: 200 });
    }
    const airport = url.searchParams.get("arrival_id") ?? "";
    serp.push(airport);
    return answer(airport);
  });
});

describe("재시도 회차 (fxRetry1 · fxRetry2) — 빠진 공항만", () => {
  it("월 · 수 · 금: 그날 받을 공항 중 받지 못한 것만 부름 (HKT 는 월요일만 · 작업 0533 · 0547)", async () => {
    fetched = ALL.filter((a) => a !== "HKT" && a !== "SGN");
    for (const cron of [CRON.fxRetry1, CRON.fxRetry2]) {
      for (const [at, want] of [[MON, ["SGN", "HKT"]], [WED, ["SGN"]], [FRI, ["SGN"]]] as const) {
        serp = [];
        await fire(cron, at);
        expect(serp, `${cron} ${at}`).toEqual(want);
      }
    }
  });
  it("빠진 공항이 없으면 호출 0 · 다시 빌드 요청 없음", async () => {
    fetched = ALL;
    await fire(CRON.fxRetry1, MON);
    await fire(CRON.fxRetry2, MON);
    expect(serp).toEqual([]);
    expect(hooks).toEqual([]);
  });
  it("화 · 목: 호출 0", async () => {
    for (const at of [TUE, THU]) await fire(CRON.fxRetry1, at);
    expect(serp).toEqual([]);
    expect(hooks).toEqual([]);
  });
  it("과세환율 · KOSIS · ECOS 는 부르지 않음", async () => {
    await fire(CRON.fxRetry1, MON);
    expect(collectCustomsRates).not.toHaveBeenCalled();
    expect(collectKosis).not.toHaveBeenCalled();
    expect(collectEcos).not.toHaveBeenCalled();
  });
  it("항공권 줄이 새로 저장되면 배포 훅으로 다시 빌드 요청 한 번", async () => {
    fetched = ALL.slice(0, -1);
    await fire(CRON.fxRetry1, MON);
    expect(serp).toHaveLength(1);
    expect(hooks).toHaveLength(1);
  });
  it("저장이 없으면(빈 결과 · 오류) 다시 빌드 요청 없음", async () => {
    fetched = ALL.slice(0, -2);
    answer = (a) => (a === ALL.at(-1) ? new Response("down", { status: 500 }) : empty());
    await fire(CRON.fxRetry1, MON);
    expect(serp).toHaveLength(2);
    expect(hooks).toEqual([]);
  });
  it("항공권 저장소가 던져도 예약 실행은 끝까지 감 · 환율 확인은 그대로", async () => {
    vi.mocked(d1AirfareStore).mockImplementation(() => {
      throw new Error("airfare boom");
    });
    await expect(fire(CRON.fxRetry1, MON)).resolves.toBeUndefined();
    expect(dailyFx).toHaveBeenCalledTimes(1);
    expect(logs.some((l) => l.includes("airfare boom"))).toBe(true);
    expect(logs.some((l) => l.includes('"monitor_'))).toBe(true);
  });
});

describe("일부 공항 누락이 드러남", () => {
  it("첫 회차에서 한 곳이 빈 결과 → 실행 기록 · 로그에 공항 코드 · level warn · 상태는 ok", async () => {
    answer = (a) => (a === "HKT" ? new Response(JSON.stringify({ prices: [], error: "응답 속 안내 글" }), { status: 200 }) : ok());
    await fire(CRON.fxDaily, MON);
    expect(runs[0]).toMatchObject({ status: "ok", message: "HKT: 빈 결과" });
    expect(airfareLog()).toMatchObject({ level: "warn", status: "ok", message: "HKT: 빈 결과" });
    expect(logs.join("\n")).not.toContain("응답 속 안내 글");
  });
  it("모두 받으면 info · 메시지 없음", async () => {
    await fire(CRON.fxDaily, MON);
    expect(airfareLog()).toMatchObject({ level: "info", status: "ok", message: null });
  });
  it("모두 빈 결과 → 상태 empty · warn · 공항 코드", async () => {
    fetched = ALL.slice(0, -2);
    answer = empty;
    await fire(CRON.fxRetry1, MON);
    expect(airfareLog()).toMatchObject({ level: "warn", status: "empty" });
    for (const a of ALL.slice(-2)) expect(airfareLog()?.message).toContain(`${a}: 빈 결과`);
  });
  it("키 값은 메시지 · 로그 · 실행 기록에 없음 (빈 결과와 오류가 섞여도)", async () => {
    answer = (a) => {
      if (a === "HKT") return empty();
      if (a === "SGN") throw new Error(`request failed api_key=${KEY}`);
      return ok();
    };
    await fire(CRON.fxDaily, MON);
    expect(JSON.stringify({ logs, runs })).not.toContain(KEY);
  });
});
