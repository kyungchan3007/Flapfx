import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import type { Env } from "../shared/env";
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

function appWith(status = 200) {
  let calls = 0;
  const app = new Hono<{ Bindings: Env }>().get("/x", cached(), (c) => {
    calls++;
    return c.json({ n: calls }, status as 200);
  });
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
    expect(cacheKey("v1", "2026-10-30", "https://a.dev/fx/USD/history?days=365")).toBe("v1|2026-10-30|/fx/USD/history?days=365");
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
