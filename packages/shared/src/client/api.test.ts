import { describe, expect, it } from "vitest";
import { api, DEFAULT_API, LIVE, mustHave } from "./api";

const json = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status });
const quick = { retryDelayMs: 0 };

// 배포한 API 실제 응답 모양 (2026-10-28)
const LATEST = {
  date: "2026-10-28",
  rates: [{ date: "2026-10-28", currency: "USD", unit: 1, baseRate: 1324.3, ttb: 1311.4, tts: 1337.2, source: "koreaexim", fetchedAt: "2026-10-28T12:30:01.000Z" }],
};

describe("api (빌드 때 받기)", () => {
  it("정상 응답 → ok · 스키마로 검사된 값", async () => {
    const r = await api.latest({ fetcher: json(LATEST) });
    expect(r).toMatchObject({ ok: true, data: { date: "2026-10-28" } });
  });

  it("모양이 다르면 → ok false · 어디가 다른지 (지어낸 값이 화면에 안 나감)", async () => {
    const r = await api.latest({ fetcher: json({ date: "2026-10-28", rates: [{ ...LATEST.rates[0], source: "guess" }] }) });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/rates\.0\.source/);
  });

  it("HTTP 오류 · 연결 실패 → 던지지 않고 ok false (빌드가 깨지지 않음)", async () => {
    expect(await api.latest({ fetcher: json({}, 503), ...quick })).toEqual({ ok: false, reason: "HTTP 503" });
    const down: typeof fetch = async () => { throw new TypeError("fetch failed"); };
    expect(await api.latest({ fetcher: down, ...quick })).toEqual({ ok: false, reason: "연결 실패" });
  });

  it("시간 초과 → ok false · 시간 초과", async () => {
    const slow: typeof fetch = (_u, init) =>
      new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason)));
    expect(await api.latest({ fetcher: slow, timeoutMs: 20, ...quick })).toEqual({ ok: false, reason: "시간 초과" });
  });

  it("연결이 잠깐 끊기면 다시 받음 · 모양이 다르거나 4xx 면 다시 안 받음 (작업 0076)", async () => {
    let n = 0;
    const flaky: typeof fetch = async () => {
      n++;
      if (n < 3) throw new TypeError("fetch failed");
      return new Response(JSON.stringify(LATEST));
    };
    expect(await api.latest({ fetcher: flaky, ...quick })).toMatchObject({ ok: true });
    expect(n).toBe(3);

    let calls = 0;
    const counted = (status: number, body: unknown = {}): typeof fetch => async () => {
      calls++;
      return new Response(JSON.stringify(body), { status });
    };
    calls = 0;
    await api.latest({ fetcher: counted(404), ...quick });
    expect(calls).toBe(1);
    calls = 0;
    await api.latest({ fetcher: counted(200, { nope: 1 }), ...quick });
    expect(calls).toBe(1);
    calls = 0;
    await api.latest({ fetcher: counted(503), ...quick });
    expect(calls).toBe(3);
  });

  it("주소: 끝 / 는 떼고 경로를 붙임", async () => {
    let url = "";
    await api.signal("USD", { base: "https://x.example/", fetcher: async (u) => { url = String(u); return new Response("{}"); } });
    expect(url).toBe("https://x.example/v1/signal/USD");
  });
});

// 작업 0476 (#611) — 부르는 쪽은 모두 /v1
describe("API 주소 /v1 (작업 0476)", () => {
  const calls = async (base?: string) => {
    const seen: string[] = [];
    const o = { base, ...quick, fetcher: (async (u: Parameters<typeof fetch>[0]) => (seen.push(String(u)), new Response("{}"))) as typeof fetch };
    for (const run of [api.latest, api.signals, api.priceLevels, api.airfareCalendar, api.tasks, api.status, api.geo, api.ig, api.ga4, api.adminVisits]) await run(o);
    await api.changes(7, o);
    await api.history("USD", 30, o);
    await api.signal("USD", o);
    await api.indicator("kcs-import:USD", 26, o);
    return seen;
  };
  const PATHS = ["/fx/latest", "/signal", "/prices/levels?base=KOR", "/airfare/calendar", "/tasks", "/status", "/geo", "/ig", "/ga4", "/admin-visits", "/fx/changes?days=7", "/fx/USD/history?days=30", "/signal/USD", "/indicators/kcs-import:USD?limit=26"];

  it("API 호스트로 부를 때 모든 경로 앞에 /v1", async () => {
    expect(await calls("https://x.example")).toEqual(PATHS.map((p) => `https://x.example/v1${p}`));
  });

  it("주소를 안 주면 환경 변수(호스트만) 또는 기본 주소 + /v1", async () => {
    const host = (process.env.TRIPFX_API_URL ?? DEFAULT_API).replace(/\/$/, "");
    expect(await calls()).toEqual(PATHS.map((p) => `${host}/v1${p}`));
  });

  it("브라우저 BFF(/bff)에는 /v1 을 붙이지 않음 — /v1 은 BFF 가 붙임", async () => {
    expect(await calls(LIVE.base)).toEqual(PATHS.map((p) => `/bff${p}`));
  });
});

describe("운영 빌드 지키기 (작업 0076)", () => {
  const bad = { ok: false as const, reason: "HTTP 500" };
  const prod = { CF_PAGES: "1", CF_PAGES_BRANCH: "main" };

  it("운영 빌드(Cloudflare Pages · main)에서 못 받으면 멈춤 — 예전 배포가 남게", () => {
    expect(() => mustHave(bad, "환율", prod)).toThrow(/운영 빌드 멈춤: 환율/);
  });

  it("미리보기 · 로컬 빌드는 멈추지 않고 그대로 (\"자료 없음\" 화면) · 받았으면 늘 그대로", () => {
    expect(mustHave(bad, "환율", { CF_PAGES: "1", CF_PAGES_BRANCH: "task/x" })).toBe(bad);
    expect(mustHave(bad, "환율", {})).toBe(bad);
    const good = { ok: true as const, data: 1 };
    expect(mustHave(good, "환율", prod)).toBe(good);
  });

  it("Workers Builds 운영 빌드(main)에서도 멈춤 · 브랜치 미리보기는 그대로 (작업 0189)", () => {
    expect(() => mustHave(bad, "환율", { WORKERS_CI: "1", WORKERS_CI_BRANCH: "main" })).toThrow(/운영 빌드 멈춤/);
    expect(mustHave(bad, "환율", { WORKERS_CI: "1", WORKERS_CI_BRANCH: "task/x" })).toBe(bad);
  });
});

// 실제 배포 API 확인 — 네트워크가 필요해서 평소엔 건너뜀: LIVE_API=1 npx vitest run src/shared
describe.runIf(process.env.LIVE_API === "1")("실제 배포 API", () => {
  it("네 경로 모두 스키마 검사 통과", async () => {
    for (const [name, r] of Object.entries({
      latest: await api.latest(),
      signals: await api.signals(),
      usd: await api.signal("USD"),
      prices: await api.priceLevels(),
    })) {
      expect(r, `${name}: ${r.ok ? "" : r.reason}`).toMatchObject({ ok: true });
    }
  }, 30_000);
});

// 작업 0591 — 묶은 기록은 res 를 붙여 따로 부름 (하루 단위 history 주소는 그대로)
describe("묶은 환율 기록 (작업 0591)", () => {
  it("historyBuckets — /v1/fx/USD/history?days=1000&res=month", async () => {
    let url = "";
    await api.historyBuckets("USD", 1000, "month", { base: "https://x.example", ...quick, fetcher: (async (u: Parameters<typeof fetch>[0]) => ((url = String(u)), new Response("{}"))) as typeof fetch });
    expect(url).toBe("https://x.example/v1/fx/USD/history?days=1000&res=month");
  });
});
