// 작업 0534 (#732) — 대만 물가 수준: IMF(NGDPD ÷ PPPGDP) 받기 · 따로 저장 · 한국 대비 · 읽기 응답은 그대로
//   고정 자료는 2026-12-10 실제 응답에서 TWN · KOR · JPN 의 2020 ~ 2027 만 자름 · values 의 "" : null 칸도 실제 응답에 있음
import { PriceLevels } from "@hav/shared/prices";
import { describe, expect, it } from "vitest";
import { app } from "../../index";
import type { Env } from "../../shared/env";
import { type PriceStore, collectPriceLevels } from "./collect";
import ngdpd from "./fixtures/imf-ngdpd.json";
import pppgdp from "./fixtures/imf-pppgdp.json";
import { imfRelative, type LevelRow } from "./levels";
import { fetchImfLevels } from "./sources/imf";
import type { PriceLevelRow } from "./sources/worldbank";
import { d1PriceStore } from "./store";

const AT = "2026-12-10T00:00:00.000Z";
const NOW = () => new Date(AT);
const YEARS = { from: 2021, to: 2026 };
const SOURCE = "imf:NGDPD/PPPGDP";
const BASE = "https://www.imf.org/external/datamapper/api/v1";

type Values = Record<string, Record<string, number>>;
const body = (indicator: string, values: Values) => ({ values: { [indicator]: values, "": null }, api: { version: "1" } });
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
/** IMF 두 지표만 답하는 가짜 · 부른 주소와 요청 설정을 남김 */
function imfFetcher(n: unknown = ngdpd, p: unknown = pppgdp, status = 200) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetcher = (async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return json(String(input).endsWith("/NGDPD") ? n : p, status);
  }) as typeof fetch;
  return { fetcher, calls };
}

describe("fetchImfLevels — IMF 응답 → 물가 수준", () => {
  // 작업 0543 · 0545 (#751) — IMF 는 User-Agent 가 빈 요청 · 브라우저 값을 403 으로 막음 (Workers fetch 는 스스로 붙이지 않음) · Workers 에서는 짧은 이름만으로도 403 → 이름 · 버전 · 사이트 주소
  it("두 지표 주소를 한 번씩 · 수집기 User-Agent(이름 · 버전 · 사이트 주소)를 붙임 · 브라우저 값 아님", async () => {
    const f = imfFetcher();
    await fetchImfLevels(YEARS, f.fetcher, NOW);
    expect(f.calls.map((c) => c.url).sort()).toEqual([`${BASE}/NGDPD`, `${BASE}/PPPGDP`]);
    for (const c of f.calls) {
      const agent = new Headers(c.init?.headers).get("user-agent");
      expect(agent, c.url).toBe("flapfx-collector/1.0 (+https://flapfx.com)");
      expect(agent).not.toMatch(/mozilla/i);
    }
  });
  it("대만 · 한국만 · 지난해까지(올해 이후 전망치는 버림) · NGDPD ÷ PPPGDP 넷째 자리", async () => {
    const rows = await fetchImfLevels(YEARS, imfFetcher().fetcher, NOW);
    const got = rows.map((r) => [r.country, r.year, r.level]).sort();
    expect(got).toEqual([
      ["KOR", 2021, 0.7232], ["KOR", 2022, 0.6083], ["KOR", 2023, 0.5909], ["KOR", 2024, 0.5751], ["KOR", 2025, 0.5543],
      ["TWN", 2021, 0.5137], ["TWN", 2022, 0.4601], ["TWN", 2023, 0.434], ["TWN", 2024, 0.4254], ["TWN", 2025, 0.4378],
    ]);
    for (const r of rows) expect([r.source, r.fetchedAt]).toEqual([SOURCE, AT]);
  });
  it("값이 한쪽만 있거나 0 이하 · 믿을 수 없는 범위면 버림 (TRV-02)", async () => {
    const n = body("NGDPD", { TWN: { "2021": 10, "2022": 0, "2023": -5, "2024": 1000, "2025": 10 }, KOR: { "2025": 55 } });
    const p = body("PPPGDP", { TWN: { "2022": 10, "2023": 10, "2024": 10, "2025": 20 }, KOR: { "2025": 0 } });
    expect((await fetchImfLevels(YEARS, imfFetcher(n, p).fetcher, NOW)).map((r) => [r.country, r.year, r.level])).toEqual([["TWN", 2025, 0.5]]);
  });
  it("모양이 다른 응답은 실패 (빈 결과로 읽지 않음)", async () => {
    for (const bad of [{}, [], { values: null }, { values: {} }, { values: { OTHER: {} } }, { values: { NGDPD: [] } }, { message: "error" }]) {
      await expect(fetchImfLevels(YEARS, imfFetcher(bad, pppgdp).fetcher, NOW), JSON.stringify(bad)).rejects.toThrow();
    }
  });
  it("HTTP 실패는 상태 코드와 함께 실패", async () => {
    await expect(fetchImfLevels(YEARS, imfFetcher(ngdpd, pppgdp, 403).fetcher, NOW)).rejects.toThrow(/403/);
  });
});

describe("collectPriceLevels — IMF 는 따로", () => {
  const WB = {
    "/country?": [{ page: 1, pages: 1 }, [{ id: "KOR", region: { id: "EAS" } }]],
    "PA.NUS.PRVT.PP": [{ page: 1, pages: 1 }, [{ countryiso3code: "KOR", date: "2025", value: 880 }]],
    "PA.NUS.FCRF": [{ page: 1, pages: 1 }, [{ countryiso3code: "KOR", date: "2025", value: 1422 }]],
  };
  const fetcher = (opts: { wbStatus?: number; imfStatus?: number; imf?: [unknown, unknown] } = {}): typeof fetch => async (input) => {
    const url = String(input);
    if (url.startsWith(BASE)) return json((opts.imf ?? [ngdpd, pppgdp])[url.endsWith("/NGDPD") ? 0 : 1], opts.imfStatus ?? 200);
    return json(Object.entries(WB).find(([k]) => url.includes(k))?.[1] ?? [], opts.wbStatus ?? 200);
  };
  function store(failImfSave = false) {
    const runs: Record<string, unknown>[] = [];
    const levels: PriceLevelRow[] = [];
    const imf: PriceLevelRow[] = [];
    const s: PriceStore = {
      async startRun(source) { runs.push({ source }); return runs.length; },
      async finishRun(id, r) { Object.assign(runs[id - 1], r); },
      async saveLevels(rows) { levels.push(...rows); return rows.length; },
      async saveImfLevels(rows) {
        if (failImfSave) throw new Error("D1 down");
        imf.push(...rows);
        return rows.length;
      },
    };
    const run = (source: string) => runs.filter((r) => r.source === source);
    return { s, run, levels, imf };
  }

  it("세계은행과 IMF 를 따로 저장 · 실행 기록도 따로 · 돌려주는 결과는 세계은행 것 그대로", async () => {
    const m = store();
    const r = await collectPriceLevels(m.s, { now: NOW, fetcher: fetcher() });
    expect(r).toEqual({ status: "ok", rows: 1, message: null, years: { from: 2021, to: 2026 } });
    expect(m.levels.map((x) => x.country)).toEqual(["KOR"]);
    expect(m.imf).toHaveLength(10);
    expect(m.run("worldbank")).toEqual([expect.objectContaining({ status: "ok", rows: 1 })]);
    expect(m.run("imf")).toEqual([expect.objectContaining({ status: "ok", rows: 10, message: null })]);
  });
  it("IMF 가 403 이어도 세계은행은 저장 · IMF 오류는 실행 기록에만", async () => {
    const m = store();
    const r = await collectPriceLevels(m.s, { now: NOW, fetcher: fetcher({ imfStatus: 403 }) });
    expect(r).toMatchObject({ status: "ok", rows: 1, message: null });
    expect(m.levels).toHaveLength(1);
    expect(m.imf).toEqual([]);
    expect(m.run("imf")).toEqual([expect.objectContaining({ status: "error", rows: 0 })]);
    expect(String(m.run("imf")[0]?.message)).toMatch(/403/);
  });
  it("IMF 저장이 실패해도 던지지 않음", async () => {
    const m = store(true);
    await expect(collectPriceLevels(m.s, { now: NOW, fetcher: fetcher() })).resolves.toMatchObject({ status: "ok", rows: 1 });
    expect(m.run("imf")).toEqual([expect.objectContaining({ status: "error", rows: 0 })]);
  });
  it("세계은행이 실패해도 IMF 는 받음", async () => {
    const m = store();
    const r = await collectPriceLevels(m.s, { now: NOW, fetcher: fetcher({ wbStatus: 502 }) });
    expect(r.status).toBe("error");
    expect(m.imf).toHaveLength(10);
    expect(m.run("imf")).toEqual([expect.objectContaining({ status: "ok" })]);
  });
  it("대만 · 한국 값이 없으면 IMF 실행 기록은 empty", async () => {
    const m = store();
    await collectPriceLevels(m.s, { now: NOW, fetcher: fetcher({ imf: [body("NGDPD", {}), body("PPPGDP", {})] }) });
    expect(m.imf).toEqual([]);
    expect(m.run("imf")).toEqual([expect.objectContaining({ status: "empty", rows: 0 })]);
  });
});

describe("imfRelative — 같은 연도 IMF 한국 값으로 나눔 (TRV-03)", () => {
  const row = (country: string, year: number, level: number): LevelRow => ({ country, year, level, source: SOURCE });

  it("실제 값: 2025 대만 0.4378 ÷ 한국 0.5543 = 0.79", () => {
    expect(imfRelative([row("KOR", 2025, 0.5543), row("TWN", 2025, 0.4378)])).toEqual({ country: "TWN", year: 2025, level: 0.4378, relative: 0.79, source: SOURCE });
  });
  it("둘 다 있는 가장 최근 연도 · 한쪽만 있는 해는 섞지 않음 · 순서와 무관", () => {
    const rows = [row("TWN", 2025, 0.4378), row("KOR", 2023, 0.5909), row("TWN", 2023, 0.434), row("KOR", 2024, 0.5751), row("TWN", 2024, 0.4254)];
    expect(imfRelative(rows)).toMatchObject({ year: 2024, level: 0.4254, relative: 0.74 });
  });
  it("대만 · 한국 중 하나가 없거나 같은 해가 없으면 null", () => {
    expect(imfRelative([])).toBeNull();
    expect(imfRelative([row("TWN", 2025, 0.4378)])).toBeNull();
    expect(imfRelative([row("KOR", 2025, 0.5543)])).toBeNull();
    expect(imfRelative([row("TWN", 2025, 0.4378), row("KOR", 2024, 0.5751)])).toBeNull();
  });
});

/** 표마다 다른 줄을 주는 가짜 D1 · 보낸 SQL 을 남김 */
function fakeD1(tables: Record<string, Record<string, unknown>[]> = {}) {
  const sqls: string[] = [];
  const stmt = (sql: string): unknown => {
    const results = Object.entries(tables).find(([name]) => new RegExp(`\\b${name}\\b`, "i").test(sql))?.[1] ?? [];
    return {
      bind: () => stmt(sql),
      run: async () => (sqls.push(sql), { success: true, results: [], meta: {} }),
      all: async () => (sqls.push(sql), { success: true, results, meta: {} }),
      first: async () => null,
      raw: async () => (sqls.push(sql), results.map((r) => Object.values(r))),
    };
  };
  return { d1: { prepare: stmt, batch: async () => [] } as unknown as D1Database, sqls };
}

describe("저장 — 새 표 imf_price_levels", () => {
  it("(country, year) 가 같으면 덮어씀 · 세계은행 표에는 쓰지 않음", async () => {
    const { d1, sqls } = fakeD1();
    expect(await d1PriceStore(d1).saveImfLevels([{ country: "TWN", year: 2025, level: 0.4378, source: SOURCE, fetchedAt: AT }])).toBe(1);
    const inserts = sqls.filter((s) => /^insert/i.test(s));
    expect(inserts.some((s) => /imf_price_levels/i.test(s) && /on conflict/i.test(s) && /do update/i.test(s))).toBe(true);
    expect(inserts.some((s) => /into "?price_levels/i.test(s))).toBe(false);
  });
  it("저장하면 응답 캐시를 비움 · 저장할 줄이 없으면 그대로 (작업 0537)", async () => {
    const { d1, sqls } = fakeD1();
    const cleared = () => sqls.some((s) => /^delete from api_cache/i.test(s));
    await d1PriceStore(d1).saveImfLevels([]);
    expect(cleared()).toBe(false);
    await d1PriceStore(d1).saveImfLevels([{ country: "TWN", year: 2025, level: 0.4378, source: SOURCE, fetchedAt: AT }]);
    expect(cleared()).toBe(true);
  });
});

describe("GET /prices/levels — 대만 한 줄 (작업 0537 · #738)", () => {
  const WB = [
    { country: "KOR", year: 2025, level: 0.6187, source: "worldbank" },
    { country: "JPN", year: 2025, level: 0.6905, source: "worldbank" },
    { country: "USA", year: 2025, level: 1, source: "worldbank" },
  ];
  const IMF = [
    { country: "TWN", year: 2025, level: 0.4378, source: SOURCE },
    { country: "KOR", year: 2025, level: 0.5543, source: SOURCE },
  ];
  const levels = async (tables: Record<string, Record<string, unknown>[]>, base = "KOR") => {
    const { d1, sqls } = fakeD1(tables);
    const res = await app.request(`/prices/levels?base=${base}`, {}, { DB: d1 } as unknown as Env);
    expect(res.status).toBe(200);
    return { rows: PriceLevels.parse(await res.json()).rows, sqls };
  };
  const pairs = (rows: PriceLevels["rows"]) => rows.map((r) => [r.country, r.relative]);

  it("base KOR: 대만 = IMF 대만 ÷ IMF 한국 · 출처 imf · 나라 코드 순", async () => {
    const { rows } = await levels({ price_levels: WB, imf_price_levels: IMF });
    expect(pairs(rows)).toEqual([["JPN", 1.116], ["KOR", 1], ["TWN", 0.79], ["USA", 1.616]]);
    expect(rows.find((r) => r.country === "TWN")).toEqual({ country: "TWN", year: 2025, level: 0.4378, relative: 0.79, source: SOURCE });
  });
  it("다른 나라 줄은 IMF 가 있든 없든 그대로 · 한국은 세계은행 값", async () => {
    const without = (await levels({ price_levels: WB })).rows;
    const withImf = (await levels({ price_levels: WB, imf_price_levels: IMF })).rows;
    expect(withImf.filter((r) => r.country !== "TWN")).toEqual(without);
  });
  it("base 가 KOR 이 아니면 대만 없음", async () => {
    const { rows } = await levels({ price_levels: WB, imf_price_levels: IMF }, "USA");
    expect(rows.map((r) => r.country)).toEqual(["JPN", "KOR", "USA"]);
  });
  it("IMF 값이 없거나 같은 해 한국 값이 없으면 대만 없음", async () => {
    for (const imf of [[], [IMF[0]], [IMF[0], { ...IMF[1], year: 2024 }]]) {
      const { rows } = await levels({ price_levels: WB, imf_price_levels: imf });
      expect(rows.map((r) => r.country), JSON.stringify(imf)).toEqual(["JPN", "KOR", "USA"]);
    }
  });
  it("세계은행에 대만이 생기면 세계은행 값 한 줄만", async () => {
    const { rows } = await levels({ price_levels: [...WB, { country: "TWN", year: 2025, level: 0.5, source: "worldbank" }], imf_price_levels: IMF });
    expect(rows.filter((r) => r.country === "TWN").map((r) => r.source)).toEqual(["worldbank"]);
  });
});
