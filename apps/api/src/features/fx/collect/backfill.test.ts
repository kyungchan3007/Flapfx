// 작업 0526 — 한 번 채우기 (배포 뒤 한 번) (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 요구(prd 사용자 결정): ECOS 731Y001 로 세 통화 최근 1년치 · 같은 실행에서 22개 통화의 예비 날 2026-04-06 · 09-15 를 수출입은행 값으로 다시 받기 ·
//   받은 값만 저장 · 못 받으면 그대로 · 다시 불러도 같은 결과 · 응답에 키 · 응답 글 없음
//
// 구현(backfill.ts)에 맞춘 계약:
//   export const BACKFILL_KOREAEXIM_DATES = ["2026-04-06", "2026-09-15"]
//   export async function backfillFx(deps: { store: RateStore; today: string; ecosKey?; koreaeximKey?; deployHook?; fetcher?; now? }): Promise<{ ecos: { status: "ok"|"empty"|"error"; rows: number }; koreaexim: { date; status; rows }[]; rebuild }>
//     - ECOS: today 기준 1년 전 ~ today · 항목 셋을 각각 한 번(요청 3회) · 한 요청 건수 한도 300 이상(1년이 100건을 넘음 · 동작 요구) → 받은 줄 전부 저장
//     - 수출입은행: 두 날짜를 날짜마다 한 번(fallback false) · 못 받으면 그대로
//     - 어느 쪽이 실패해도 던지지 않음 · 결과에 키 · 응답 글 없음
import { describe, expect, it } from "vitest";
import type { RateStore } from "./collect";
import { BACKFILL_KOREAEXIM_DATES, backfillFx } from "./backfill";

const NOW = () => new Date("2026-12-09T05:00:00Z"); // 한국 14:00 · 12-09
const TODAY = "2026-12-09";
const run = (t: ReturnType<typeof setup>) => backfillFx({ store: t.store, today: TODAY, ecosKey: KEY, koreaeximKey: EXIM_KEY, fetcher: t.fetcher, now: NOW });
const KEY = "EcosKey+/zz==";
const EXIM_KEY = "EximKey/abc";

function setup(opts: { ecosFail?: boolean; eximFail?: boolean } = {}) {
  const saved: { date: string; currency: string; source: string; unit: number; baseRate: number }[] = [];
  const store: RateStore = {
    startRun: async () => 1,
    finishRun: async () => undefined,
    saveRates: async (rows) => (saved.push(...rows.map((r) => ({ date: r.date, currency: r.currency, source: r.source, unit: r.unit, baseRate: r.baseRate }))), rows.length),
  };
  const urls: string[] = [];
  const fetcher: typeof fetch = async (u) => {
    const url = String(u);
    urls.push(url);
    if (url.includes("koreaexim")) {
      if (opts.eximFail) return new Response("", { status: 500 });
      return new Response(JSON.stringify([{ result: 1, cur_unit: "USD", ttb: "1,310", tts: "1,350", deal_bas_r: "1,330" }, { result: 1, cur_unit: "JPY(100)", ttb: "900", tts: "920", deal_bas_r: "910" }]));
    }
    if (url.includes("ecos.bok.or.kr")) {
      if (opts.ecosFail) return new Response("", { status: 500 });
      const item = url.split("/").at(-1)!;
      return new Response(JSON.stringify({ StatisticSearch: { row: [{ ITEM_CODE1: item, TIME: "20260105", DATA_VALUE: "5.5" }, { ITEM_CODE1: item, TIME: "20260106", DATA_VALUE: "5.6" }] } }));
    }
    throw new Error(`예상 밖 요청 ${url}`); // Frankfurter 등은 부르면 안 됨
  };
  return { store, saved, urls, fetcher };
}

describe("한 번 채우기 (backfillFx)", () => {
  it("예비 날 두 날짜는 2026-04-06 · 2026-09-15", () => {
    expect(BACKFILL_KOREAEXIM_DATES).toEqual(["2026-04-06", "2026-09-15"]);
  });

  it("ECOS — 항목마다 한 번(세 번) · 최근 1년(2025-12-09 ~ 2026-12-09) · 건수 한도 300 이상", async () => {
    const t = setup();
    await run(t);
    const ecos = t.urls.filter((u) => u.includes("ecos.bok.or.kr"));
    expect(ecos).toHaveLength(3);
    for (const item of ["0000035", "0000034", "0000031"]) {
      const u = ecos.find((x) => x.endsWith(`/${item}`));
      expect(u, item).toBeDefined();
      const m = /\/json\/kr\/1\/(\d+)\/731Y001\/D\/20251209\/20261209\//.exec(u!);
      expect(m, `${item} ${u}`).not.toBeNull();
      expect(Number(m![1])).toBeGreaterThanOrEqual(300);
    }
  });

  it("받은 값만 저장 — 통화 · 단위 · 값 그대로 · source ecos · 돌려주는 값은 저장한 줄 수", async () => {
    const t = setup();
    const r = await run(t);
    const ecos = t.saved.filter((s) => s.source === "ecos");
    expect(ecos).toHaveLength(6);
    expect(r.ecos).toEqual({ status: "ok", rows: 6 });
    expect(ecos.filter((s) => s.currency === "VND").every((s) => s.unit === 100)).toBe(true);
    expect(ecos.find((s) => s.currency === "TWD" && s.date === "2026-01-06")).toMatchObject({ baseRate: 5.6, unit: 1 });
  });

  it("수출입은행 — 두 날짜를 한 번씩 · 받은 값만 저장 (예비는 받지 않음)", async () => {
    const t = setup();
    const r = await run(t);
    const exim = t.urls.filter((u) => u.includes("koreaexim"));
    expect(exim).toHaveLength(2);
    expect(exim.some((u) => u.includes("searchdate=20260406"))).toBe(true);
    expect(exim.some((u) => u.includes("searchdate=20260915"))).toBe(true);
    expect(r.koreaexim).toEqual([{ date: "2026-04-06", status: "ok", rows: 2 }, { date: "2026-09-15", status: "ok", rows: 2 }]);
    expect(t.saved.filter((s) => s.source === "koreaexim").map((s) => s.date).sort()).toEqual(["2026-04-06", "2026-04-06", "2026-09-15", "2026-09-15"]);
  });

  it("수출입은행이 못 받으면 그대로 — 던지지 않고 저장 없음 · 예비 부르지 않음 · ECOS 는 계속", async () => {
    const t = setup({ eximFail: true });
    const r = await run(t);
    expect(r.ecos).toEqual({ status: "ok", rows: 6 });
    expect(r.koreaexim.map((x) => [x.status, x.rows])).toEqual([["error", 0], ["error", 0]]);
    expect(t.saved.some((s) => s.source === "koreaexim" || s.source === "frankfurter")).toBe(false);
  });

  it("ECOS 가 실패해도 던지지 않고 수출입은행 다시 받기는 함", async () => {
    const t = setup({ ecosFail: true });
    const r = await run(t);
    expect(r.ecos).toEqual({ status: "error", rows: 0 });
    expect(r.koreaexim.reduce((n, x) => n + x.rows, 0)).toBe(4);
  });

  it("결과에 인증키 · 응답 글이 없음 (상태 · 줄 수만 · 오류 글도 없음)", async () => {
    const t = setup({ ecosFail: true });
    const r = await run(t);
    expect(Object.keys(r).sort()).toEqual(["ecos", "koreaexim", "rebuild"]);
    const all = JSON.stringify(r);
    expect(all).not.toContain(KEY);
    expect(all).not.toContain(EXIM_KEY);
  });

  it("두 번 불러도 같은 결과 (같은 줄을 같은 키로 저장 · 덮어쓰기라 늘지 않음은 저장소 몫)", async () => {
    const a = setup();
    const b = setup();
    const r1 = await run(a);
    const r2 = await run(b);
    expect(r2).toEqual(r1);
    expect(b.saved).toEqual(a.saved);
  });
});
