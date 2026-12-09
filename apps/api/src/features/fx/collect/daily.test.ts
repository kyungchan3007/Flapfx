// 평일 환율 예약 실행 — 작업 0094 · 0121 · 0156 에 작업 0526(ECOS 출처별 수집) 을 더함 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// 작업 0526 — builder 가 바꿀 것 (daily.ts · sdd "수집")
//   DailyDeps: hasOfficialRates 를 hasSourceRates(date, source: "koreaexim" | "ecos") 로 · ecosKey?: string 추가 (hasRates 는 그대로)
//   DailyResult = { skipped: true } | { skipped: false; date: string; koreaexim: CollectResult | null; ecos: CollectResult | null; rebuild: RebuildResult | "not-needed" }
//       null = 이번에 부르지 않음(이미 그 출처 값이 있어 건너뜀)
//   dailyFx(date, retry, deps)
//     - 첫 예약(retry false): 수출입은행 · ECOS 를 따로 부름(한쪽이 실패해도 다른 쪽은 저장) · 이미 값이 있어도 둘 다 부름 · ECOS 예비는 쓰지 않음
//     - 다시 하는 예약(retry true): 출처별로 판정 — 값이 있는 출처는 건너뜀 · 둘 다 있으면 { skipped: true } · 수출입은행 값만 있어도 ECOS 만 다시 받음(반대도)
//     - 새 줄이 저장되면(어느 한쪽이라도 rows > 0) 다시 빌드 한 번 · 아무것도 저장되지 않으면 "not-needed"
//     - ECOS 마지막 실패 판정: 한국 17:30 이후 · retry · 그날 수출입은행 공식 값이 있고 ECOS 값이 없으면 collectEcosDay(…, { fallback: true }) → 세 통화만 예비
//       (17:30 전 · 수출입은행 값이 없는 날(공휴일일 수 있음)은 예비 없음)
import { describe, expect, it } from "vitest";
import type { RateStore } from "./collect";
import { dailyFx } from "./daily";

const NOW = () => new Date("2026-10-30T04:30:00Z"); // 한국 13:30
const LATE = () => new Date("2026-10-30T08:40:00Z"); // 한국 17:40
const EARLY = () => new Date("2026-10-30T06:00:00Z"); // 한국 15:00
const HOOK = "https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/test-hook";
const ECOS_KEY = "EcosKey+/zz==";

type Mode = "ok" | "empty" | "partial" | "oneFail" | 525; // oneFail = 필리핀 페소 항목만 HTTP 오류 // partial = ECOS 가 베트남 동만 줌
type Opts = {
  has?: boolean; // 오늘 값이 하나라도 있나 (hasRates)
  exim?: "has"; // 오늘 수출입은행 공식 값이 이미 있음
  ecosHas?: boolean; // 오늘 ECOS 공식 값이 이미 있음
  eximMode?: Mode;
  ecosMode?: Mode;
  hook?: string;
  hookStatus?: number;
  now?: () => Date;
};

function deps(opts: Opts = {}) {
  const calls: string[] = [];
  const saved: { currency: string; source: string }[] = [];
  const store: RateStore = {
    startRun: async () => 1,
    finishRun: async () => undefined,
    officialCurrencies: async (source?: string) => (source === "koreaexim" ? ["USD"] : ["VND", "PHP", "TWD"]), // 최근 30일에 그 출처가 준 통화
    saveRates: async (rows) => {
      saved.push(...rows.map((r) => ({ currency: r.currency, source: r.source })));
      return rows.length;
    },
  };
  const eximMode = opts.eximMode ?? "ok";
  const ecosMode = opts.ecosMode ?? "ok";
  const fetcher: typeof fetch = async (u, init) => {
    const url = String(u);
    if (url === HOOK) return (calls.push("POST hook"), new Response("", { status: opts.hookStatus ?? 200 }));
    if (url.includes("koreaexim")) {
      calls.push("GET koreaexim");
      if (eximMode === 525) return new Response("", { status: 525 });
      return new Response(JSON.stringify(eximMode === "empty" ? [] : [{ result: 1, cur_unit: "USD", ttb: "1,310", tts: "1,350", deal_bas_r: "1,330" }]));
    }
    if (url.includes("ecos.bok.or.kr")) {
      calls.push("GET ecos");
      if (ecosMode === 525) return new Response("", { status: 500 });
      const item = url.split("/").at(-1)!;
      if (ecosMode === "oneFail" && item === "0000034") return new Response("", { status: 500 });
      if (ecosMode === "partial" && item !== "0000035") return new Response(JSON.stringify({ RESULT: { CODE: "INFO-200", MESSAGE: "해당하는 데이터가 없습니다." } }));
      if (ecosMode === "empty") return new Response(JSON.stringify({ RESULT: { CODE: "INFO-200", MESSAGE: "해당하는 데이터가 없습니다." } }));
      return new Response(JSON.stringify({ StatisticSearch: { row: [{ ITEM_CODE1: item, TIME: "20261030", DATA_VALUE: "5.63" }] } }));
    }
    // Frankfurter
    calls.push(`${init?.method ?? "GET"} frankfurter`);
    return new Response(JSON.stringify(["USD", "VND", "PHP", "TWD"].map((quote) => ({ date: "2026-10-30", base: "KRW", quote, rate: 0.001 }))));
  };
  const hasSourceRates = async (_date: string, source: string) => (source === "koreaexim" ? opts.exim === "has" : (opts.ecosHas ?? false)) || saved.some((s) => s.source === source); // 이번 실행에서 저장한 값도 상태에 반영
  return {
    calls,
    saved,
    count: (s: string) => calls.filter((c) => c === s).length,
    d: { store, hasRates: async () => opts.has ?? false, hasSourceRates, koreaeximKey: "k", ecosKey: ECOS_KEY, deployHook: opts.hook, fetcher, now: opts.now ?? NOW },
  };
}

describe("첫 예약(12:00) — 수출입은행 · ECOS 를 따로 부름 (작업 0526 · 요구 1)", () => {
  it("둘 다 받아 저장 · 다시 빌드는 한 번", async () => {
    const t = deps({ hook: HOOK });
    const r = await dailyFx("2026-10-30", false, t.d);
    expect(r).toMatchObject({ skipped: false, date: "2026-10-30", rebuild: "requested", koreaexim: { status: "ok", source: "koreaexim", rows: 1 }, ecos: { status: "ok", source: "ecos-fx", rows: 3 } });
    expect(t.count("GET koreaexim")).toBe(1);
    expect(t.count("GET ecos")).toBe(3);
    expect(t.count("POST hook")).toBe(1);
    expect(t.saved.filter((s) => s.source === "ecos").map((s) => s.currency).sort()).toEqual(["PHP", "TWD", "VND"]);
  });

  it("값이 이미 있어도 첫 예약은 둘 다 수집 (공식 값이 예비 값을 덮게 FX-05)", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: true });
    const r = await dailyFx("2026-10-30", false, t.d);
    expect(r).toMatchObject({ skipped: false, koreaexim: { status: "ok" }, ecos: { status: "ok" } });
    expect(t.saved).toHaveLength(4);
  });

  it("ECOS 가 실패해도 수출입은행 값은 그대로 저장 · 저장됐으니 다시 빌드 · ECOS 예비는 첫 예약에 쓰지 않음", async () => {
    const t = deps({ ecosMode: 525, hook: HOOK });
    const r = await dailyFx("2026-10-30", false, t.d);
    expect(r).toMatchObject({ skipped: false, rebuild: "requested", koreaexim: { status: "ok", rows: 1 }, ecos: { status: "error", rows: 0 } });
    expect(t.saved.map((s) => s.source)).toEqual(["koreaexim"]);
    expect(t.count("GET frankfurter")).toBe(0);
  });

  it("수출입은행이 실패해도 ECOS 값은 그대로 저장 (수출입은행 쪽 예비는 22개 거르기 대상 · ECOS 통화는 채우지 않음)", async () => {
    const t = deps({ eximMode: 525, hook: HOOK });
    const r = await dailyFx("2026-10-30", false, t.d);
    expect(r).toMatchObject({ skipped: false, rebuild: "requested", ecos: { status: "ok", rows: 3 } });
    expect(t.saved.filter((s) => s.source === "ecos")).toHaveLength(3);
    expect(t.saved.filter((s) => s.source === "frankfurter").map((s) => s.currency)).toEqual(["USD"]); // 예비는 수출입은행 통화만
  });

  it("받은 값이 하나도 없으면(공휴일 등) 다시 빌드하지 않음", async () => {
    const t = deps({ eximMode: "empty", ecosMode: "empty", hook: HOOK });
    const r = await dailyFx("2026-10-30", false, t.d);
    expect(r).toMatchObject({ skipped: false, rebuild: "not-needed", koreaexim: { status: "empty" }, ecos: { status: "empty" } });
    expect(t.calls).not.toContain("POST hook");
  });

  it("배포 훅이 실패해도 수집 결과는 그대로", async () => {
    const t = deps({ hook: HOOK, hookStatus: 500 });
    expect(await dailyFx("2026-10-30", false, t.d)).toMatchObject({ rebuild: "failed", koreaexim: { status: "ok", rows: 1 }, ecos: { rows: 3 } });
  });
});

describe("다시 하는 예약 · 메우기 — 출처별로 판정 (작업 0526 · 요구 2)", () => {
  it("둘 다 이미 있으면 아무것도 안 함 (수집 · 다시 빌드 둘 다)", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: true, hook: HOOK });
    expect(await dailyFx("2026-10-30", true, t.d)).toEqual({ skipped: true });
    expect(t.calls).toEqual([]);
  });

  it("수출입은행 값은 있고 ECOS 값만 없는 날 → ECOS 만 다시 받음 (수출입은행은 부르지 않음) · 저장되면 다시 빌드", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ skipped: false, koreaexim: null, ecos: { status: "ok", rows: 3 }, rebuild: "requested" });
    expect(t.count("GET koreaexim")).toBe(0);
    expect(t.count("GET ecos")).toBe(3);
    expect(t.count("POST hook")).toBe(1);
  });

  it("ECOS 값은 있고 수출입은행 값만 없으면 수출입은행만 다시 받음", async () => {
    const t = deps({ has: true, exim: undefined, ecosHas: true, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ skipped: false, ecos: null, koreaexim: { status: "ok", rows: 1 }, rebuild: "requested" });
    expect(t.count("GET ecos")).toBe(0);
  });

  it("둘 다 없으면 둘 다 받고 다시 빌드는 한 번", async () => {
    const t = deps({ hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ skipped: false, koreaexim: { status: "ok" }, ecos: { status: "ok" }, rebuild: "requested" });
    expect(t.count("POST hook")).toBe(1);
  });

  it("예비 값만 있는 날 수출입은행 다시 시도가 또 실패하면 예비를 받지 않고 · 저장 없으면 빌드도 안 함 (작업 0121 그대로)", async () => {
    const t = deps({ has: true, exim: undefined, ecosHas: true, eximMode: 525, hook: HOOK });
    const r = await dailyFx("2026-11-05", true, t.d);
    expect(r).toMatchObject({ skipped: false, koreaexim: { status: "error", rows: 0 }, ecos: null, rebuild: "not-needed" });
    expect(t.calls).toEqual(["GET koreaexim"]);
    expect(t.saved).toEqual([]);
  });

  it("다시 받았는데 ECOS 가 비어 있으면 저장 없음 · 다시 빌드 안 함", async () => {
    const t = deps({ has: true, exim: "has", ecosMode: "empty", hook: HOOK });
    expect(await dailyFx("2026-10-30", true, t.d)).toMatchObject({ ecos: { status: "empty" }, rebuild: "not-needed" });
    expect(t.calls).not.toContain("POST hook");
  });
});

describe("ECOS 마지막 실패 날만 세 통화를 예비로 (작업 0526 · 요구 4 · 사용자 결정)", () => {
  it("한국 17:40 · 수출입은행 값 있음 · ECOS 가 또 실패 → 세 통화만 Frankfurter 로 · 새 값이라 다시 빌드", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, ecosMode: 525, now: LATE, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ skipped: false, koreaexim: null, ecos: { status: "ok", source: "ecos-fx→frankfurter", rows: 3 }, rebuild: "requested" });
    expect(t.saved.map((s) => s.currency).sort()).toEqual(["PHP", "TWD", "VND"]);
    expect(t.saved.every((s) => s.source === "frankfurter")).toBe(true);
  });

  it("같은 상황이어도 17:30 전(한국 15:00)에는 예비를 쓰지 않음", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, ecosMode: 525, now: EARLY, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ ecos: { status: "error" }, rebuild: "not-needed" });
    expect(t.count("GET frankfurter")).toBe(0);
  });

  it("같은 실행에서 수출입은행을 막 받은 경우도 — 수출입은행을 먼저 처리한 뒤 상태로 봄 → ECOS 가 실패하면 세 통화 예비 (lead 결정 b)", async () => {
    const t = deps({ ecosMode: 525, now: LATE, hook: HOOK }); // 시작할 때는 둘 다 없음
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ koreaexim: { status: "ok", rows: 1 }, ecos: { status: "ok", source: "ecos-fx→frankfurter", rows: 3 }, rebuild: "requested" });
    expect(t.saved.filter((s) => s.source === "frankfurter").map((s) => s.currency).sort()).toEqual(["PHP", "TWD", "VND"]);
    expect(t.calls.indexOf("GET koreaexim")).toBeLessThan(t.calls.indexOf("GET frankfurter"));
  });

  it("17:40 에 ECOS 가 일부(동만)만 줬으면 — 받은 통화는 ECOS 값 · 빠진 통화(PHP · TWD)만 예비 (사용자 결정)", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, ecosMode: "partial", now: LATE, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ koreaexim: null, ecos: { status: "ok", source: "ecos-fx→frankfurter", rows: 3 }, rebuild: "requested" });
    expect(Object.fromEntries(t.saved.map((s) => [s.currency, s.source]))).toEqual({ VND: "ecos", PHP: "frankfurter", TWD: "frankfurter" });
  });

  it("17:40 에 한 항목(필리핀)만 실패 — 실패한 통화(PHP)만 예비 · 받은 두 통화는 ECOS 값 (리뷰 꼭 고침)", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, ecosMode: "oneFail", now: LATE, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ ecos: { status: "ok", source: "ecos-fx→frankfurter", rows: 3 }, rebuild: "requested" });
    expect(Object.fromEntries(t.saved.map((s) => [s.currency, s.source]))).toEqual({ VND: "ecos", TWD: "ecos", PHP: "frankfurter" });
  });

  it("17:30 전에는 한 항목이 실패해도 예비 없음 · 받은 두 통화만 저장 · 저장됐으니 다시 빌드", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, ecosMode: "oneFail", now: EARLY, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ ecos: { status: "ok", source: "ecos-fx", rows: 2, message: expect.stringMatching(/^ecos-fx partial:/) }, rebuild: "requested" });
    expect(t.saved.map((s) => s.currency).sort()).toEqual(["TWD", "VND"]);
    expect(t.count("GET frankfurter")).toBe(0);
  });

  it("17:30 전에는 일부만 받아도 예비 없음 · 받은 통화만 저장하고 다음 다시 받기에서 빠진 통화를 받음", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, ecosMode: "partial", now: EARLY, hook: HOOK });
    const r = await dailyFx("2026-10-30", true, t.d);
    expect(r).toMatchObject({ ecos: { status: "ok", source: "ecos-fx", rows: 1 }, rebuild: "requested" });
    expect(t.saved.map((s) => s.currency)).toEqual(["VND"]);
    expect(t.count("GET frankfurter")).toBe(0);
  });

  it("ECOS 가 일부만 있는 날 다시 받기 — hasSourceRates(ecos) 가 false 면 ECOS 를 다시 부름 (수출입은행은 부르지 않음)", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, hook: HOOK });
    await dailyFx("2026-10-30", true, t.d);
    expect(t.count("GET ecos")).toBe(3);
    expect(t.count("GET koreaexim")).toBe(0);
  });

  it("17:40 에 ECOS 가 값을 주면 예비는 부르지 않음", async () => {
    const t = deps({ has: true, exim: "has", ecosHas: false, now: LATE });
    await dailyFx("2026-10-30", true, t.d);
    expect(t.count("GET frankfurter")).toBe(0);
    expect(t.saved.every((s) => s.source === "ecos")).toBe(true);
  });

  it("수출입은행 값이 없는 날(공휴일일 수 있음)은 17:40 에도 세 통화를 예비로 채우지 않음", async () => {
    const t = deps({ eximMode: "empty", ecosMode: "empty", now: LATE });
    await dailyFx("2026-10-30", true, t.d);
    expect(t.saved).toEqual([]);
    expect(t.count("GET frankfurter")).toBe(0);
  });

  it("첫 예약(12:00)에는 늦은 시각이어도 ECOS 예비 판정을 쓰지 않음", async () => {
    const t = deps({ ecosMode: 525, now: LATE });
    await dailyFx("2026-10-30", false, t.d);
    expect(t.saved.filter((s) => s.source === "frankfurter")).toEqual([]);
  });
});

describe("첫 예약만 같은 실행 안에서 다시 시도 (작업 0156)", () => {
  it("첫 예약 — 525 면 정한 간격만큼 다시 수출입은행을 부름", async () => {
    const t = deps({ eximMode: 525 });
    const waits: number[] = [];
    await dailyFx("2026-11-12", false, { ...t.d, retryDelays: [30_000, 90_000], sleep: async (ms) => void waits.push(ms) });
    expect(t.count("GET koreaexim")).toBe(3);
    expect(waits).toEqual([30_000, 90_000]);
  });
  it("다시 하는 예약(13:30 · 15:00)은 한 번만 — 이미 다음 예약이 있음", async () => {
    const t = deps({ eximMode: 525, has: true, exim: undefined, ecosHas: true });
    await dailyFx("2026-11-12", true, { ...t.d, retryDelays: [30_000, 90_000], sleep: async () => {} });
    expect(t.count("GET koreaexim")).toBe(1);
  });
});
