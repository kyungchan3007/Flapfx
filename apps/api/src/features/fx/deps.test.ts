// 작업 0526 — 환율 수집 준비물에 ECOS 키 · 출처별 판정 (builder: deps.ts · store.ts)
//   fxDeps(env).ecosKey = env.ECOS_KEY · hasSourceRates(date, source) 가 D1 한 줄 읽기("... where date = ? and source = ? limit 1")
//   ensureDeps 에 fallbackCurrencies(date) (그 날짜 예비(frankfurter) 줄 통화) · officialCurrencies(source) 는 그 출처 최근 30일 통화
import { describe, expect, it } from "vitest";
import type { Env } from "../../shared/env";
import { ensureDeps, fxDeps } from "./deps";
import { d1RateStore, hasSourceRates } from "./store";

type Call = { sql: string; binds: unknown[] };
function fakeD1(first: unknown = null, rows: unknown[] = []) {
  const calls: Call[] = [];
  const stmt = (sql: string, binds: unknown[]) => {
    calls.push({ sql, binds });
    return { bind: (...b: unknown[]) => stmt(sql, b), run: async () => ({ success: true, results: [], meta: {} }), all: async () => ({ success: true, results: rows, meta: {} }), first: async () => first, raw: async () => [] };
  };
  return { d1: { prepare: (sql: string) => stmt(sql, []), batch: async () => [] } as unknown as D1Database, calls };
}

describe("환율 수집 준비물 (작업 0526)", () => {
  it("ECOS 키를 넘김 · 출처별 판정 함수가 있음 · 예전 hasOfficialRates 는 없음", () => {
    const d = fxDeps({ DB: fakeD1().d1, ECOS_KEY: "ecos-key", KOREAEXIM_KEY: "k" } as unknown as Env);
    expect(d.ecosKey).toBe("ecos-key");
    expect(typeof d.hasSourceRates).toBe("function");
    expect("hasOfficialRates" in d).toBe(false);
    const e = ensureDeps({ DB: fakeD1().d1 } as unknown as Env);
    expect(typeof e.fallbackCurrencies).toBe("function");
  });
});

describe("hasSourceRates (작업 0526)", () => {
  it("koreaexim · frankfurter — 그 날짜 · 그 출처 한 줄만 읽음 · 줄이 있으면 true", async () => {
    const t = fakeD1({ x: 1 });
    expect(await hasSourceRates(t.d1, "2026-12-09", "koreaexim")).toBe(true);
    const q = t.calls.findLast((c) => c.binds.length > 0)!;
    expect(q.sql).toMatch(/limit 1/i);
    expect(q.binds).toEqual(["2026-12-09", "koreaexim"]);
    expect(await hasSourceRates(fakeD1(null).d1, "2026-12-09", "koreaexim")).toBe(false);
  });

  it("ecos — 그 날 줄이 세 개 이상이어야 true (일부만 받은 날은 다시 받음 · count 로 판정)", async () => {
    const t = fakeD1({ n: 3 });
    expect(await hasSourceRates(t.d1, "2026-12-09", "ecos")).toBe(true);
    const q = t.calls.findLast((c) => c.binds.length > 0)!;
    expect(q.sql).toMatch(/count\(/i);
    expect(q.sql).toMatch(/source = 'ecos'/i);
    expect(q.binds).toEqual(["2026-12-09"]);
    expect(await hasSourceRates(fakeD1({ n: 4 }).d1, "2026-12-09", "ecos")).toBe(true);
    for (const n of [2, 1, 0]) expect(await hasSourceRates(fakeD1({ n }).d1, "2026-12-09", "ecos"), `n=${n}`).toBe(false);
    expect(await hasSourceRates(fakeD1(null).d1, "2026-12-09", "ecos")).toBe(false);
  });
});

describe("D1 저장 — 공식 출처 둘은 덮어쓰고 예비만 덮지 않음 (작업 0526 · FX-05)", () => {
  const row = (source: "koreaexim" | "ecos" | "frankfurter") => ({ date: "2026-12-09", currency: "VND", unit: 100, baseRate: 5.6, ttb: null, tts: null, source, fetchedAt: "2026-12-09T03:00:00.000Z" });
  const insertOf = (t: ReturnType<typeof fakeD1>) => t.calls.findLast((c) => /insert into "?fx_rates"?/i.test(c.sql) && c.binds.length > 0)!;

  it("ecos 줄 → on conflict do update (덮어씀)", async () => {
    const t = fakeD1();
    await d1RateStore(t.d1).saveRates([row("ecos")]);
    expect(insertOf(t).sql).toMatch(/do update/i);
  });
  it("koreaexim 줄 → 그대로 덮어씀", async () => {
    const t = fakeD1();
    await d1RateStore(t.d1).saveRates([row("koreaexim")]);
    expect(insertOf(t).sql).toMatch(/do update/i);
  });
  it("frankfurter 줄 → 이미 있는 줄을 건드리지 않음 (do nothing)", async () => {
    const t = fakeD1();
    await d1RateStore(t.d1).saveRates([row("frankfurter")]);
    expect(insertOf(t).sql).toMatch(/do nothing/i);
  });
});

// 작업 0526 리뷰 꼭 고침 2 — 섞인 묶음에서도 공식 줄(koreaexim · ecos)만 덮고 frankfurter 는 언제나 덮지 않음 (builder: store.ts saveRates 가 출처별로 나눠 저장)
describe("saveRates 섞인 묶음 (리뷰 꼭 고침)", () => {
  const mk = (currency: string, source: "koreaexim" | "ecos" | "frankfurter") => ({ date: "2026-12-09", currency, unit: 1, baseRate: 1.5, ttb: null, tts: null, source, fetchedAt: "2026-12-09T03:00:00.000Z" });
  const inserts = (t: ReturnType<typeof fakeD1>) => t.calls.filter((c) => /insert into "?fx_rates"?/i.test(c.sql) && c.binds.length > 0);

  it("공식 + 예비가 한 묶음 — 공식 줄은 do update 문 · 예비 줄은 do nothing 문 · 서로의 값이 섞이지 않음", async () => {
    const t = fakeD1();
    const n = await d1RateStore(t.d1).saveRates([mk("USD", "koreaexim"), mk("VND", "ecos"), mk("JPY", "frankfurter")]);
    expect(n).toBe(3);
    const upd = inserts(t).filter((c) => /do update/i.test(c.sql));
    const non = inserts(t).filter((c) => /do nothing/i.test(c.sql));
    expect(upd.length).toBeGreaterThan(0);
    expect(non.length).toBeGreaterThan(0);
    const updBinds = upd.flatMap((c) => c.binds);
    const nonBinds = non.flatMap((c) => c.binds);
    expect(updBinds).toEqual(expect.arrayContaining(["USD", "VND"]));
    expect(updBinds).not.toContain("JPY"); // 예비 줄이 덮어쓰기 문에 들어가지 않음
    expect(nonBinds).toContain("JPY");
    expect(nonBinds).not.toContain("USD");
    expect(nonBinds).not.toContain("VND");
  });

  it("예비만 있는 묶음은 덮어쓰기 문이 없음 · 공식만 있는 묶음은 do nothing 문이 없음", async () => {
    const a = fakeD1();
    await d1RateStore(a.d1).saveRates([mk("JPY", "frankfurter")]);
    expect(inserts(a).some((c) => /do update/i.test(c.sql))).toBe(false);
    const b = fakeD1();
    await d1RateStore(b.d1).saveRates([mk("USD", "koreaexim")]);
    expect(inserts(b).some((c) => /do nothing/i.test(c.sql))).toBe(false);
  });

  it("빈 목록은 SQL 을 보내지 않음 · 줄이 있으면 저장해 둔 응답(api_cache)을 비움", async () => {
    const e = fakeD1();
    expect(await d1RateStore(e.d1).saveRates([])).toBe(0);
    expect(inserts(e)).toEqual([]);
    const t = fakeD1();
    await d1RateStore(t.d1).saveRates([mk("JPY", "frankfurter")]);
    expect(t.calls.some((c) => /delete from "?api_cache"?/i.test(c.sql))).toBe(true);
  });
});

