// 오늘 환율이 없으면 수집 (작업 0106 · 0121) + 작업 0526(출처별 판정 · 예비 날 출처별 복구) (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// 작업 0526 — builder 가 바꿀 것 (ensure.ts · sdd "수집")
//   deps: DailyDeps(hasSourceRates · ecosKey 포함) + lastRunAt + fallbackDate(today) + fallbackCurrencies(date: string): Promise<string[]>   // 그 날짜에 예비(frankfurter) 줄로 남은 통화
//   오늘 판정은 dailyFx(today, true, deps) 에 맡김 → 빠진 출처만 받음 (daily.test.ts)
//   오늘 값이 둘 다 있으면 지난 예비 날을 복구: 그 날의 예비 통화로 출처를 정함
//     - 예비 통화에 수출입은행 통화(USD 등)가 있으면 수출입은행 다시 받기 · VND · PHP · TWD 가 있으면 ECOS 다시 받기 · 둘 다면 둘 다
//     - 예비는 다시 받지 않음(fallback false) · 다시 빌드 안 함 · 결과 { done: true, skipped: false, date: 지난 날짜, koreaexim, ecos, rebuild: "not-needed" } (안 부른 출처는 null)
import { describe, expect, it } from "vitest";
import type { RateStore } from "./collect";
import { ensureToday, ensureWindow } from "./ensure";

const ECOS_ROW = (item: string) => ({ StatisticSearch: { row: [{ ITEM_CODE1: item, TIME: "20261104", DATA_VALUE: "5.63" }] } });

function deps(opts: { at?: Date; exim?: boolean; ecos?: boolean; past?: string; pastCurrencies?: string[]; ecosFails?: boolean } = {}) {
  const saved: { date: string; currency: string; source: string }[] = [];
  const calls: string[] = [];
  const store: RateStore = {
    startRun: async () => 1,
    finishRun: async () => undefined,
    saveRates: async (r) => (saved.push(...r.map((x) => ({ date: x.date, currency: x.currency, source: x.source }))), r.length),
  };
  const fetcher: typeof fetch = async (u) => {
    const url = String(u);
    if (url.includes("koreaexim")) {
      calls.push("koreaexim");
      const day = /searchdate=(\d{8})/.exec(url)![1];
      return new Response(JSON.stringify([{ result: 1, cur_unit: "USD", ttb: "1", tts: "2", deal_bas_r: "1,330" }]), { headers: { "x-day": day } });
    }
    if (url.includes("ecos.bok.or.kr")) {
      calls.push("ecos");
      if (opts.ecosFails) return new Response("", { status: 500 });
      const m = /\/D\/(\d{8})\//.exec(url)![1];
      return new Response(JSON.stringify({ StatisticSearch: { row: [{ ITEM_CODE1: url.split("/").at(-1), TIME: m, DATA_VALUE: "5.63" }] } }));
    }
    calls.push("frankfurter");
    return new Response("[]");
  };
  void ECOS_ROW;
  return {
    saved,
    calls,
    d: {
      store,
      hasRates: async () => (opts.exim ?? false) || (opts.ecos ?? false),
      hasSourceRates: async (_date: string, source: string) => (source === "koreaexim" ? (opts.exim ?? false) : (opts.ecos ?? false)),
      fallbackDate: async () => opts.past ?? null,
      fallbackCurrencies: async () => opts.pastCurrencies ?? [],
      koreaeximKey: "k",
      ecosKey: "e",
      ...(opts.at ? { now: () => opts.at! } : {}), // 예비 판정이 보는 시각(운영에서는 지금)
      fetcher,
    },
  };
}

describe("오늘 환율이 없으면 수집 (작업 0106)", () => {
  it("평일 오후 · 오늘 값 없음 · 최근 수집 없음 → 두 출처 수집", async () => {
    const t = deps();
    expect(await ensureToday(t.d, new Date("2026-10-30T06:10:00Z"))).toMatchObject({ done: true, skipped: false, koreaexim: { status: "ok" }, ecos: { status: "ok" } });
    expect(t.saved.map((s) => s.source).sort()).toEqual(["ecos", "ecos", "ecos", "koreaexim"]);
  });
  it("수출입은행 값만 있고 ECOS 값이 없으면 ECOS 만 받음 (작업 0526)", async () => {
    const t = deps({ exim: true });
    const r = await ensureToday(t.d, new Date("2026-10-30T06:10:00Z"));
    expect(r).toMatchObject({ done: true, skipped: false, koreaexim: null, ecos: { status: "ok", rows: 3 } });
    expect(t.calls).not.toContain("koreaexim");
  });
  it("둘 다 있으면 아무것도 안 함", async () => {
    const t = deps({ exim: true, ecos: true });
    expect(await ensureToday(t.d, new Date("2026-10-30T06:10:00Z"))).toEqual({ done: true, skipped: true });
    expect(t.saved).toEqual([]);
  });
  it("주말 · 한국 11:30 전은 안 함", async () => {
    expect((await ensureToday(deps().d, new Date("2026-10-31T06:00:00Z"))).done).toBe(false);
    expect(await ensureToday(deps().d, new Date("2026-10-30T02:00:00Z"))).toEqual({ done: false, why: "too-early" });
  });
  // 작업 0590: 20분 확인은 경로의 writeLimit 로 (routes.test.ts · shared/http/write-limit.test.ts)
  it("수집 시간 창 — 주말 weekend · 평일 11:30 전 too-early · 11:30 부터 null", () => {
    expect(ensureWindow(new Date("2026-10-31T06:00:00Z"))).toBe("weekend");
    expect(ensureWindow(new Date("2026-10-30T02:29:00Z"))).toBe("too-early");
    expect(ensureWindow(new Date("2026-10-30T02:30:00Z"))).toBeNull();
  });
  it("한국 17:40 에 수출입은행 값이 있는데 ECOS 가 또 실패하면 ECOS 세 통화를 예비로 (작업 0526 · 마지막 메우기)", async () => {
    const at = new Date("2026-10-30T08:40:00Z");
    const t = deps({ exim: true, ecosFails: true, at });
    await ensureToday(t.d, at);
    expect(t.saved.filter((s) => s.source === "frankfurter")).toEqual([]); // 가짜 Frankfurter 는 빈 응답 → 저장 없음 · 부르기만 함
    expect(t.calls).toContain("frankfurter");
  });
});

describe("지난 예비 날 복구는 출처별 (작업 0121 · 0526)", () => {
  const AT = new Date("2026-11-05T06:10:00Z");

  it("예비 통화가 수출입은행 통화뿐이면 수출입은행만 다시 받음 · 다시 빌드 안 함", async () => {
    const t = deps({ exim: true, ecos: true, past: "2026-11-04", pastCurrencies: ["USD", "JPY"] });
    expect(await ensureToday(t.d, AT)).toMatchObject({ done: true, skipped: false, date: "2026-11-04", koreaexim: { status: "ok", rows: 1 }, ecos: null, rebuild: "not-needed" });
    expect(t.calls).toEqual(["koreaexim"]);
  });

  it("예비 통화가 VND · PHP · TWD 뿐이면 ECOS 만 다시 받음 (그 날짜로)", async () => {
    const t = deps({ exim: true, ecos: true, past: "2026-11-04", pastCurrencies: ["VND", "PHP", "TWD"] });
    const r = await ensureToday(t.d, AT);
    expect(r).toMatchObject({ done: true, skipped: false, date: "2026-11-04", koreaexim: null, ecos: { status: "ok", rows: 3 }, rebuild: "not-needed" });
    expect(t.calls.every((c) => c === "ecos")).toBe(true);
    expect(t.saved.every((s) => s.date === "2026-11-04" && s.source === "ecos")).toBe(true);
  });

  it("둘이 섞여 있으면 둘 다", async () => {
    const t = deps({ exim: true, ecos: true, past: "2026-11-04", pastCurrencies: ["USD", "VND"] });
    expect(await ensureToday(t.d, AT)).toMatchObject({ koreaexim: { status: "ok" }, ecos: { status: "ok" } });
  });

  it("예비는 다시 받지 않음 (복구 중 실패해도 Frankfurter 를 부르지 않음)", async () => {
    const t = deps({ exim: true, ecos: true, ecosFails: true, past: "2026-11-04", pastCurrencies: ["VND"] });
    const r = await ensureToday(t.d, AT);
    expect(r).toMatchObject({ ecos: { status: "error" } });
    expect(t.calls).not.toContain("frankfurter");
  });

  it("예비로 남은 날이 없으면 오늘 결과 그대로", async () => {
    const t = deps({ exim: true, ecos: true });
    expect(await ensureToday(t.d, AT)).toEqual({ done: true, skipped: true });
  });
});
