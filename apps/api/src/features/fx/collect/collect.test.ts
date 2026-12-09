import { describe, expect, it } from "vitest";
import { type RateStore, collectDay, collectEcosDay } from "./collect";
import type { RateRow } from "../sources/rate";

const NOW = () => new Date("2026-10-28T03:00:00Z");

function memoryStore() {
  const runs: Record<number, Record<string, unknown>> = {};
  const saved: RateRow[] = [];
  const store: RateStore = {
    async startRun(source, startedAt) {
      const id = Object.keys(runs).length + 1;
      runs[id] = { source, startedAt };
      return id;
    },
    async finishRun(id, r) {
      Object.assign(runs[id], r);
    },
    async saveRates(rows) {
      saved.push(...rows);
      return rows.length;
    },
  };
  return { store, runs, saved };
}

const json = (body: unknown, status = 200) => new Response(body === "" ? "" : JSON.stringify(body), { status });

/** URL 로 출처를 나눠 답하는 가짜 fetch */
const fetcher =
  (exim: () => Response, frank: () => Response): typeof fetch =>
  async (u) =>
    String(u).includes("koreaexim") ? exim() : frank();

const EXIM_OK = [{ result: 1, cur_unit: "USD", ttb: "1,312.1", tts: "1,338.5", deal_bas_r: "1,325.3" }];
const FRANK_OK = [{ date: "2026-10-28", base: "KRW", quote: "USD", rate: 0.00075 }];

describe("collectDay", () => {
  it("수출입은행 성공 → 그대로 저장 · 예비는 부르지 않음", async () => {
    const { store, runs, saved } = memoryStore();
    let frankCalled = false;
    const r = await collectDay(store, "2026-10-28", {
      koreaeximKey: "k",
      now: NOW,
      fetcher: fetcher(() => json(EXIM_OK), () => { frankCalled = true; return json(FRANK_OK); }),
    });
    expect(r).toMatchObject({ status: "ok", source: "koreaexim", rows: 1 });
    expect(saved[0]).toMatchObject({ currency: "USD", baseRate: 1325.3, source: "koreaexim" });
    expect(frankCalled).toBe(false);
    expect(runs[1]).toMatchObject({ source: "koreaexim", status: "ok", rows: 1 });
  });

  it("데이터 없는 날 (비영업일) → empty · 예비로 채우지 않음 (FX-02)", async () => {
    const { store, saved } = memoryStore();
    const r = await collectDay(store, "2026-10-03", { koreaeximKey: "k", now: NOW, fetcher: fetcher(() => json(""), () => json(FRANK_OK)) });
    expect(r).toMatchObject({ status: "empty", source: "koreaexim", rows: 0 });
    expect(saved).toEqual([]);
  });

  it("키 없음 · 인증 오류 · 한도 마감 → Frankfurter 로 채우고 이유를 남김", async () => {
    for (const exim of [undefined, "bad"]) {
      const { store, runs, saved } = memoryStore();
      const r = await collectDay(store, "2026-10-28", {
        koreaeximKey: exim,
        now: NOW,
        fetcher: fetcher(() => json([{ result: 3 }]), () => json(FRANK_OK)),
      });
      expect(r).toMatchObject({ status: "ok", source: "koreaexim→frankfurter", rows: 1 });
      expect(saved[0].source).toBe("frankfurter");
      expect(String(runs[1].message)).toMatch(exim ? /result-3/ : /no-key/);
      expect(runs[1].source).toBe("koreaexim→frankfurter"); // 실행 기록에도 실제 출처 (로컬 수집에서 찾은 버그)
    }
  });

  it("예비는 주말을 채우지 않음 — 수출입은행처럼 영업일만 (실제 로컬 수집에서 일요일 141개가 들어온 것을 막음)", async () => {
    const { store, saved } = memoryStore();
    let frankCalled = false;
    const r = await collectDay(store, "2026-10-25", {
      now: NOW,
      fetcher: fetcher(() => json(""), () => { frankCalled = true; return json([{ ...FRANK_OK[0], date: "2026-10-25" }]); }),
    });
    expect(r).toMatchObject({ status: "empty", source: "koreaexim→frankfurter" });
    expect(saved).toEqual([]);
    expect(frankCalled).toBe(false);
  });

  it("예비가 다른 날짜(이전 영업일)를 주면 저장하지 않음 → empty", async () => {
    const { store, saved } = memoryStore();
    const r = await collectDay(store, "2026-10-27", {
      now: NOW,
      fetcher: fetcher(() => json(""), () => json([{ ...FRANK_OK[0], date: "2026-10-26" }])),
    });
    expect(r.status).toBe("empty");
    expect(saved).toEqual([]);
  });

  it("예비는 공식 출처가 주던 통화만 채움 — 목록이 하루만 160개로 늘지 않게 (작업 0098)", async () => {
    const { store, saved } = memoryStore();
    store.officialCurrencies = async () => ["USD"];
    const frank = [...FRANK_OK, { date: "2026-10-28", base: "KRW", quote: "XAU", rate: 0.0000001 }, { date: "2026-10-28", base: "KRW", quote: "ZAR", rate: 0.013 }];
    const r = await collectDay(store, "2026-10-28", { fetcher: fetcher(() => json({}, 500), () => json(frank)), now: NOW });
    expect(r.status).toBe("ok");
    expect(saved.map((x) => x.currency)).toEqual(["USD"]);
  });

  it("처음 수집(공식 출처 기록 없음)이면 예비를 거르지 않음", async () => {
    const { store, saved } = memoryStore();
    store.officialCurrencies = async () => [];
    const frank = [...FRANK_OK, { date: "2026-10-28", base: "KRW", quote: "ZAR", rate: 0.013 }];
    await collectDay(store, "2026-10-28", { fetcher: fetcher(() => json({}, 500), () => json(frank)), now: NOW });
    expect(saved.map((x) => x.currency).sort()).toEqual(["USD", "ZAR"]);
  });

  it("둘 다 실패 → error 로 기록 (숨기지 않음)", async () => {
    const { store, runs } = memoryStore();
    const r = await collectDay(store, "2026-10-28", { now: NOW, fetcher: fetcher(() => json("x", 500), () => json("x", 503)) });
    expect(r.status).toBe("error");
    expect(String(runs[1].message)).toMatch(/no-key.*HTTP 503/);
  });
});

describe("수출입은행 일시 오류 다시 시도 (작업 0156)", () => {
  const noWait = async () => {};

  it("525 뒤 성공 → 공식 값 저장 · 몇 번 실패했는지 남김 · 예비는 부르지 않음", async () => {
    const { store, runs, saved } = memoryStore();
    const answers = [json("", 525), json(EXIM_OK)];
    const waits: number[] = [];
    let frank = 0;
    const r = await collectDay(store, "2026-10-28", {
      koreaeximKey: "k",
      now: NOW,
      retryDelays: [30_000, 90_000],
      sleep: async (ms) => void waits.push(ms),
      fetcher: fetcher(() => answers.shift()!, () => (frank++, json(FRANK_OK))),
    });
    expect(r).toMatchObject({ status: "ok", source: "koreaexim", rows: 1, message: "koreaexim retried-1: 앞선 실패 http-525" });
    expect(waits).toEqual([30_000]);
    expect(frank).toBe(0);
    expect(saved[0].source).toBe("koreaexim");
    expect(runs[1].status).toBe("ok");
  });

  it("계속 525 → 정한 횟수만 다시 하고 예비로", async () => {
    const { store } = memoryStore();
    let exim = 0;
    const r = await collectDay(store, "2026-10-28", {
      koreaeximKey: "k",
      now: NOW,
      retryDelays: [1, 1],
      sleep: noWait,
      fetcher: fetcher(() => (exim++, json("", 525)), () => json(FRANK_OK)),
    });
    expect(exim).toBe(3);
    expect(r.source).toBe("koreaexim→frankfurter");
    expect(r.message).toBe("koreaexim http-525: HTTP 525 (다시 시도 2회 · http-525 · http-525)");
  });

  it("인증 오류 같은 일시 오류가 아닌 실패는 다시 하지 않음", async () => {
    const { store } = memoryStore();
    let exim = 0;
    await collectDay(store, "2026-10-28", {
      koreaeximKey: "k",
      now: NOW,
      retryDelays: [1, 1],
      sleep: noWait,
      fetcher: fetcher(() => (exim++, json([{ result: 3 }])), () => json(FRANK_OK)),
    });
    expect(exim).toBe(1);
  });

  it("간격을 주지 않으면 한 번만 (기존 동작)", async () => {
    const { store } = memoryStore();
    let exim = 0;
    await collectDay(store, "2026-10-28", { koreaeximKey: "k", now: NOW, fetcher: fetcher(() => (exim++, json("", 525)), () => json(FRANK_OK)) });
    expect(exim).toBe(1);
  });
});

// ── 작업 0526 — ECOS 따로 수집 · 예비는 출처별 (테스트 먼저 · 구현 전에는 FAIL 이 정상) ──
// builder 가 만들 것 (collect.ts)
//   RateStore.officialCurrencies?(source: "koreaexim" | "ecos"): Promise<string[]>   // 그 출처가 최근 30일에 준 통화 · saveRates 는 공식 출처(koreaexim · ecos)면 덮어씀
//   collectDay: 수출입은행 실패 날 예비는 officialCurrencies("koreaexim") 로 거름 → 세 통화(VND · PHP · TWD)를 채우지 않음
//   export async function collectEcosDay(store, date, opts: { ecosKey?: string; fetcher?: typeof fetch; now?: () => Date; fallback?: boolean }): Promise<CollectResult>
//     - 실행 기록 source "ecos-fx" (지표 수집의 "ecos" 와 섞이지 않게) · 결과 source 도 "ecos-fx"
//     - 성공: 세 통화 줄 저장(source ecos) → ok · 데이터 없음(INFO-200 · 비영업일) → empty · 오류 → error (던지지 않음 · 저장 없음)
//     - opts.fallback 이 참이고 ECOS 가 빈 값이거나 오류면 Frankfurter 로 VND · PHP · TWD 만 채움 (source frankfurter · 결과 source "ecos-fx→frankfurter" · 주말 · 요청 날짜가 아닌 줄은 안 채움)
//     - fallback 이 아니면 Frankfurter 를 부르지 않음 · ECOS 가 값을 줬으면 fallback 이어도 부르지 않음
//     - 실행 기록 · 결과 메시지에 인증키 값을 남기지 않음
describe("collectEcosDay (작업 0526)", () => {
  const KEY = "EcosKey+/zz==";
  const row = (item: string, v: string) => ({ ITEM_CODE1: item, TIME: "20261209", DATA_VALUE: v });
  const ECOS_OK = { StatisticSearch: { row: [] as object[] } };
  const ecosFor = (item: string) => json({ StatisticSearch: { row: [row(item, { "0000035": "5.63", "0000034": "25.41", "0000031": "46.12" }[item]!)] } });
  const NO_DATA = { RESULT: { CODE: "INFO-200", MESSAGE: "해당하는 데이터가 없습니다." } };
  const FRANK3 = ["VND", "PHP", "TWD", "USD"].map((quote) => ({ date: "2026-12-09", base: "KRW", quote, rate: 0.01 }));
  const NOW9 = () => new Date("2026-12-09T09:00:00Z");

  const f = (ecos: (item: string) => Response, frank: () => Response = () => json(FRANK3)) => {
    const calls = { ecos: 0, frank: 0 };
    const fx: typeof fetch = async (u) => {
      const url = String(u);
      if (url.includes("ecos.bok.or.kr")) return (calls.ecos++, ecos(url.split("/").at(-1)!));
      return (calls.frank++, frank());
    };
    return { fx, calls };
  };

  it("성공 → 세 통화 저장(source ecos · 송금 환율 null) · 실행 기록 source ecos-fx · 예비 안 부름", async () => {
    const { store, runs, saved } = memoryStore();
    const { fx, calls } = f(ecosFor);
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: fx, now: NOW9, fallback: true });
    expect(r).toMatchObject({ status: "ok", source: "ecos-fx", rows: 3 });
    expect(saved.map((x) => x.currency).sort()).toEqual(["PHP", "TWD", "VND"]);
    expect(saved.every((x) => x.source === "ecos" && x.ttb === null && x.tts === null)).toBe(true);
    expect(saved.find((x) => x.currency === "VND")).toMatchObject({ unit: 100, baseRate: 5.63 });
    expect(runs[1]).toMatchObject({ source: "ecos-fx", status: "ok", rows: 3 });
    expect(calls.frank).toBe(0);
  });

  it("데이터 없음(비영업일) → empty · 예비 없음이면 저장 없음", async () => {
    const { store, saved } = memoryStore();
    const { fx, calls } = f(() => json(NO_DATA));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: fx, now: NOW9 });
    expect(r).toMatchObject({ status: "empty", source: "ecos-fx", rows: 0 });
    expect(saved).toEqual([]);
    expect(calls.frank).toBe(0);
  });

  it("오류 · 키 없음 → error · 던지지 않음 · 저장 없음 · 예비 안 부름 (fallback 아님)", async () => {
    for (const ecosKey of [KEY, undefined]) {
      const { store, runs, saved } = memoryStore();
      const { fx, calls } = f(() => json({ RESULT: { CODE: "ERROR-602", MESSAGE: "과도한 호출" } }));
      const r = await collectEcosDay(store, "2026-12-09", { ecosKey, fetcher: fx, now: NOW9 });
      expect(r).toMatchObject({ status: "error", source: "ecos-fx", rows: 0 });
      expect(saved).toEqual([]);
      expect(runs[1]).toMatchObject({ source: "ecos-fx", status: "error" });
      expect(calls.frank).toBe(0);
    }
  });

  it("실행 기록 · 결과 글에 인증키가 없음 (네트워크 오류 글에 주소가 섞여도)", async () => {
    const { store, runs } = memoryStore();
    const boom: typeof fetch = async (u) => {
      throw new Error(`fetch failed ${String(u)}`);
    };
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: boom, now: NOW9 });
    const all = JSON.stringify([r, runs]);
    expect(r.status).toBe("error");
    expect(all).not.toContain(KEY);
    expect(all).not.toContain(encodeURIComponent(KEY));
  });

  it("fallback + ECOS 빈 값 → 예비에서 세 통화만(USD 는 안 채움) · source frankfurter · 결과 source ecos-fx→frankfurter", async () => {
    const { store, runs, saved } = memoryStore();
    const { fx } = f(() => json(NO_DATA));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: fx, now: NOW9, fallback: true });
    expect(r).toMatchObject({ status: "ok", source: "ecos-fx→frankfurter", rows: 3 });
    expect(saved.map((x) => x.currency).sort()).toEqual(["PHP", "TWD", "VND"]);
    expect(saved.every((x) => x.source === "frankfurter")).toBe(true);
    expect(runs[1].source).toBe("ecos-fx→frankfurter");
  });

  it("fallback + ECOS 오류 → 같게 예비 · 이유는 기록에 남김", async () => {
    const { store, runs, saved } = memoryStore();
    const { fx } = f(() => json("", 500));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: fx, now: NOW9, fallback: true });
    expect(r.status).toBe("ok");
    expect(saved.map((x) => x.currency).sort()).toEqual(["PHP", "TWD", "VND"]);
    expect(String(runs[1].message)).toMatch(/http-500/);
  });

  it("fallback 이어도 주말 · 다른 날짜 줄은 채우지 않음", async () => {
    const wk = memoryStore();
    const a = f(() => json(NO_DATA));
    const r1 = await collectEcosDay(wk.store, "2026-12-12", { ecosKey: KEY, fetcher: a.fx, now: NOW9, fallback: true });
    expect(r1.status).toBe("empty");
    expect(a.calls.frank).toBe(0);
    const other = memoryStore();
    const b = f(() => json(NO_DATA), () => json(FRANK3.map((x) => ({ ...x, date: "2026-12-08" }))));
    const r2 = await collectEcosDay(other.store, "2026-12-09", { ecosKey: KEY, fetcher: b.fx, now: NOW9, fallback: true });
    expect(r2.status).toBe("empty");
    expect(other.saved).toEqual([]);
  });

  it("ECOS 가 일부만 줬고 fallback 이면 — 받은 통화는 ECOS 값 그대로, 못 받은 통화만 예비로 (작업 0526 결정)", async () => {
    const { store, saved, runs } = memoryStore();
    const { fx, calls } = f((item) => (item === "0000035" ? ecosFor(item) : json(NO_DATA)));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: fx, now: NOW9, fallback: true });
    expect(r).toMatchObject({ status: "ok", source: "ecos-fx→frankfurter", rows: 3 });
    expect(calls.frank).toBe(1);
    const by = Object.fromEntries(saved.map((x) => [x.currency, x.source]));
    expect(by).toEqual({ VND: "ecos", PHP: "frankfurter", TWD: "frankfurter" }); // USD 는 채우지 않음 · VND 는 예비로 덮지 않음
    expect(saved.find((x) => x.currency === "VND")).toMatchObject({ baseRate: 5.63, unit: 100 });
    expect(runs[1].source).toBe("ecos-fx→frankfurter");
  });

  it("ECOS 가 일부만 줬고 fallback 이 아니면 — 받은 통화만 저장 · 예비 안 부름 (다시 받기에서 빠진 통화를 받음)", async () => {
    const { store, saved } = memoryStore();
    const { fx, calls } = f((item) => (item === "0000035" ? ecosFor(item) : json(NO_DATA)));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: fx, now: NOW9 });
    expect(r).toMatchObject({ status: "ok", source: "ecos-fx", rows: 1 });
    expect(saved.map((x) => x.currency)).toEqual(["VND"]);
    expect(calls.frank).toBe(0);
    void ECOS_OK;
  });
});

describe("수출입은행 실패 날 예비는 22개만 — 세 통화 제외 (작업 0526 · prd 4 · 결정: 수출입은행 쪽 예비는 ECOS 통화를 채우지 않음)", () => {
  it("officialCurrencies 를 koreaexim 으로 부르고, 그 목록에 없는 VND · PHP · TWD 는 예비가 와도 저장하지 않음", async () => {
    const { store, saved } = memoryStore();
    const asked: string[] = [];
    store.officialCurrencies = async (source?: string) => {
      asked.push(String(source));
      return ["USD", "JPY"];
    };
    const frank = ["USD", "VND", "PHP", "TWD", "JPY"].map((quote) => ({ date: "2026-10-28", base: "KRW", quote, rate: 0.001 }));
    await collectDay(store, "2026-10-28", { fetcher: fetcher(() => json({}, 500), () => json(frank)), now: NOW });
    expect(asked).toEqual(["koreaexim"]);
    expect(saved.map((x) => x.currency).sort()).toEqual(["JPY", "USD"]);
  });
});

// 작업 0526 리뷰 꼭 고침 1 — 항목 하나 실패: 받은 통화는 저장 · 실행 기록에 "ecos-fx partial: …"(항목 · 코드만 · 키 없음) · 모두 실패일 때만 error
describe("collectEcosDay — 일부 항목 실패 (리뷰 꼭 고침)", () => {
  const KEY = "EcosKey+/zz==";
  const okRow = (item: string) => json({ StatisticSearch: { row: [{ ITEM_CODE1: item, TIME: "20261209", DATA_VALUE: { "0000035": "5.63", "0000034": "25.41", "0000031": "46.12" }[item] }] } });
  const fx = (answer: (item: string) => Response, frank: () => Response = () => json(["VND", "PHP", "TWD", "USD"].map((quote) => ({ date: "2026-12-09", base: "KRW", quote, rate: 0.01 })))) => {
    const calls = { frank: 0 };
    const fetcher: typeof fetch = async (u) => {
      const url = String(u);
      return url.includes("ecos.bok.or.kr") ? answer(url.split("/").at(-1)!) : (calls.frank++, frank());
    };
    return { fetcher, calls };
  };
  const NOW9 = () => new Date("2026-12-09T09:00:00Z");

  it("한 항목이 실패해도 받은 두 통화는 저장 · ok · 실행 기록 메시지에 partial · 실패한 항목과 코드 · 키 없음", async () => {
    const { store, saved, runs } = memoryStore();
    const t = fx((item) => (item === "0000034" ? json("", 500) : okRow(item)));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: t.fetcher, now: NOW9 });
    expect(r).toMatchObject({ status: "ok", source: "ecos-fx", rows: 2 });
    expect(saved.map((x) => x.currency).sort()).toEqual(["TWD", "VND"]);
    expect(String(runs[1].message)).toMatch(/^ecos-fx partial:/);
    expect(String(runs[1].message)).toContain("0000034");
    expect(String(runs[1].message)).toContain("http-500");
    expect(JSON.stringify([r, runs])).not.toContain(KEY);
    expect(t.calls.frank).toBe(0);
  });

  it("세 항목이 모두 실패하면 그때만 error · 저장 없음", async () => {
    const { store, saved } = memoryStore();
    const t = fx(() => json("", 500));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: t.fetcher, now: NOW9 });
    expect(r).toMatchObject({ status: "error", rows: 0 });
    expect(saved).toEqual([]);
  });

  it("일부 실패 + fallback(그날 마지막 다시 받기) → 실패한 통화(PHP)만 예비 · 받은 통화는 ECOS 값 그대로 · 예비 USD 는 안 채움", async () => {
    const { store, saved } = memoryStore();
    const t = fx((item) => (item === "0000034" ? json("", 500) : okRow(item)));
    const r = await collectEcosDay(store, "2026-12-09", { ecosKey: KEY, fetcher: t.fetcher, now: NOW9, fallback: true });
    expect(r).toMatchObject({ status: "ok", source: "ecos-fx→frankfurter", rows: 3 });
    expect(Object.fromEntries(saved.map((x) => [x.currency, x.source]))).toEqual({ VND: "ecos", TWD: "ecos", PHP: "frankfurter" });
    expect(t.calls.frank).toBe(1);
  });
});

