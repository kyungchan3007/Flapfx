import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { Env } from "../shared/env";
import { validate } from "../shared/http/validate";
import { cacheKey, cached, clearApiCache, clearApiCacheFor } from "./cache";
import { OTHER_KEYS, TASK_KEYS, sqliteD1 } from "./sqlite-d1.testkit";

/** api_cache 만 흉내 내는 가짜 D1 — select · insert or replace · delete */
function fakeD1() {
  const rows = new Map<string, string>();
  const d1 = {
    prepare(sql: string) {
      let args: unknown[] = [];
      const stmt = {
        bind: (...a: unknown[]) => ((args = a), stmt),
        first: async () => (sql.startsWith("select") && rows.has(String(args[0])) ? { body: rows.get(String(args[0])) } : null),
        run: async () => {
          if (sql.startsWith("insert")) rows.set(String(args[0]), String(args[1]));
          if (sql.startsWith("delete")) rows.clear();
          return {};
        },
      };
      return stmt;
    },
  };
  return { rows, d1: d1 as unknown as D1Database };
}

const Query = z.object({ days: z.coerce.number().int().default(365), res: z.enum(["day", "week"]).default("day") });

/** /x 는 쿼리를 받는 경로(입력 검사 → 캐시) · /plain 은 쿼리를 받지 않는 경로 */
function appWith(status = 200) {
  let calls = 0;
  const count = () => ({ n: ++calls });
  const app = new Hono<{ Bindings: Env }>()
    .get("/x", validate("query", Query), cached(), (c) => c.json(count(), status as 200))
    .get("/plain", cached(), (c) => c.json(count()));
  return { app, calls: () => calls };
}

describe("읽기 응답 캐시 (작업 0083)", () => {
  it("같은 날 · 같은 버전 · 같은 경로는 두 번째부터 저장한 응답 (처리기를 다시 안 부름)", async () => {
    const { d1 } = fakeD1();
    const { app, calls } = appWith();
    const env = { DB: d1, CF_VERSION_METADATA: { id: "v1", tag: "", timestamp: "" } } as Env;
    const a = await app.request("/x?days=365", {}, env);
    expect(a.headers.get("x-cache")).toBe("miss");
    const b = await app.request("/x?days=365", {}, env);
    expect(b.headers.get("x-cache")).toBe("hit");
    expect(await b.json()).toEqual({ n: 1 });
    expect(b.headers.get("content-type")).toContain("application/json");
    expect(calls()).toBe(1);
  });

  it("쿼리 · 배포 버전이 다르면 다른 키", async () => {
    const { d1 } = fakeD1();
    const { app, calls } = appWith();
    await app.request("/x?days=1", {}, { DB: d1 } as Env);
    await app.request("/x?days=2", {}, { DB: d1 } as Env);
    await app.request("/x?days=2", {}, { DB: d1, CF_VERSION_METADATA: { id: "v2", tag: "", timestamp: "" } } as Env);
    expect(calls()).toBe(3);
    expect(cacheKey("v1", "2026-10-30", "https://a.dev/fx/USD/history?x=1", { days: 365 })).toBe("v1|2026-10-30|/fx/USD/history?days=365");
    expect(cacheKey("v1", "2026-10-30", "https://a.dev/signal?x=1")).toBe("v1|2026-10-30|/signal");
  });

  it("200 이 아니면 저장 안 함", async () => {
    const { d1, rows } = fakeD1();
    const { app } = appWith(500);
    await app.request("/x", {}, { DB: d1 } as Env);
    expect(rows.size).toBe(0);
  });

  it("자료를 저장하면 비움 → 다음 요청은 새로 계산", async () => {
    const { d1 } = fakeD1();
    const { app, calls } = appWith();
    await app.request("/x", {}, { DB: d1 } as Env);
    await clearApiCache(d1);
    const r = await app.request("/x", {}, { DB: d1 } as Env);
    expect(r.headers.get("x-cache")).toBe("miss");
    expect(calls()).toBe(2);
  });

  it("캐시 표가 고장 나도 원래 응답은 나감", async () => {
    const broken = { prepare: () => { throw new Error("no such table: api_cache"); } } as unknown as D1Database;
    const { app } = appWith();
    const r = await app.request("/x", {}, { DB: broken } as Env);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ n: 1 });
  });

  it("구간 캐시 — 같은 5분 안이면 저장한 응답 · 다음 구간이면 새로 (작업 0105)", async () => {
    const { d1 } = fakeD1();
    let calls = 0;
    const app = new Hono<{ Bindings: Env }>().get("/s", cached({ bucketMs: 5 * 60_000 }), (c) => c.json({ n: ++calls }));
    const env = { DB: d1 } as Env;
    const realNow = Date.now;
    try {
      Date.now = () => Date.parse("2026-10-30T05:01:00Z");
      await app.request("/s", {}, env);
      Date.now = () => Date.parse("2026-10-30T05:04:59Z");
      expect((await app.request("/s", {}, env)).headers.get("x-cache")).toBe("hit");
      Date.now = () => Date.parse("2026-10-30T05:05:00Z");
      expect((await app.request("/s", {}, env)).headers.get("x-cache")).toBe("miss");
      expect(calls).toBe(2);
    } finally {
      Date.now = realNow;
    }
  });
});

describe("캐시 우회 막기 (작업 0625)", () => {
  /** 차례로 부르고 처리기가 돈 횟수를 돌려줌 */
  async function callsFor(...paths: string[]) {
    const { d1 } = fakeD1();
    const { app, calls } = appWith();
    for (const p of paths) expect((await app.request(p, {}, { DB: d1 } as Env)).status).toBe(200);
    return calls();
  }

  it("쿼리를 받지 않는 경로는 무엇을 붙여도 같은 캐시", async () => {
    expect(await callsFor("/plain", "/plain?x=1", "/plain?x=2&y=3")).toBe(1);
  });

  it("쿼리를 받는 경로는 모르는 값을 붙여도 같은 캐시", async () => {
    expect(await callsFor("/x?days=30", "/x?days=30&x=1", "/x?x=2&days=30")).toBe(1);
  });

  it("순서가 다르거나 기본값을 생략해도 같은 캐시", async () => {
    expect(await callsFor("/x", "/x?days=365", "/x?res=day&days=365", "/x?days=365&res=day", "/x?days=0365")).toBe(1);
  });

  it("경로를 다르게 인코딩해도 같은 캐시", async () => {
    expect(await callsFor("/plain", "/%70lain", "/pl%61in")).toBe(1);
  });

  it("실제로 쓰는 값이 다르면 다른 캐시", async () => {
    expect(await callsFor("/x?days=30", "/x?days=31", "/x?days=30&res=week", "/plain")).toBe(4);
  });

  it("쿼리 검사가 캐시보다 뒤에 있으면 저장하지 않음 — 다른 값이 섞이지 않게 (작업 0626)", async () => {
    const { d1, rows } = fakeD1();
    const app = new Hono<{ Bindings: Env }>().get("/late", cached(), validate("query", Query), (c) => c.json({ days: c.req.valid("query").days }));
    const days = async (n: number) => (await app.request(`/late?days=${n}`, {}, { DB: d1 } as Env)).json();
    expect(await days(30)).toEqual({ days: 30 });
    expect(await days(365)).toEqual({ days: 365 });
    expect(rows.size).toBe(0);
  });
});

describe("경로 지정 지우기 (작업 0607)", () => {
  it("작업 목록 경로(쿼리 붙은 것 포함)만 지우고 다른 키는 남김", async () => {
    const t = sqliteD1();
    t.seed([...TASK_KEYS, ...OTHER_KEYS]);
    await clearApiCacheFor(t.d1, ["/v1/tasks", "/tasks"]);
    expect(t.keys()).toEqual([...OTHER_KEYS].sort());
  });

  it("경로 하나만 주면 그 경로만 지움 (/tasks 는 |/v1/tasks 로 끝나는 키를 고르지 않음)", async () => {
    const t = sqliteD1();
    t.seed([...TASK_KEYS, ...OTHER_KEYS]);
    await clearApiCacheFor(t.d1, ["/tasks"]);
    expect(t.keys()).toContain("v1|2026-12-17T05:00|/v1/tasks");
    expect(t.keys()).not.toContain("v1|2026-12-17T05:00|/tasks");
    expect(t.keys()).not.toContain("v1|2026-12-17T05:00|/v1/tasks?x=1" + "!");
  });

  it("지우기가 실패해도 던지지 않음", async () => {
    const t = sqliteD1({ failDeleteCache: true });
    await expect(clearApiCacheFor(t.d1, ["/v1/tasks", "/tasks"])).resolves.toBeUndefined();
  });
});
