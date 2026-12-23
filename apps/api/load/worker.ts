// 부하 테스트 전용 Worker (작업 0624) — 운영 앱을 그대로 부르고, 캐시 비우기와 읽은 행 수 세기만 더함 · 배포하지 않음
import { clearApiCache, clearApiCacheOf, DATA_CACHE_ROOTS } from "../src/db/cache";
import { app } from "../src/index";
import type { Env } from "../src/shared/env";

type Rows = { read: number; written: number };

/** 모든 조회를 all() 로 바꿔 meta 의 행 수를 더함 — 앱이 쓰는 first · all · raw · run 만 */
function countingStatement(stmt: D1PreparedStatement, rows: Rows): D1PreparedStatement {
  const all = async () => {
    const r = await stmt.all<Record<string, unknown>>();
    rows.read += r.meta.rows_read;
    rows.written += r.meta.rows_written;
    return r;
  };
  return {
    bind: (...values: unknown[]) => countingStatement(stmt.bind(...values), rows),
    all,
    run: all,
    first: async () => (await all()).results[0] ?? null,
    raw: async () => (await all()).results.map((r) => Object.values(r)),
  } as unknown as D1PreparedStatement;
}

export default {
  async fetch(request: Request, env: Env & { COUNT_ROWS?: string }, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/__load/clear") {
      // ?data=fx 처럼 주면 그 자료의 응답만 · 없으면 전체
      const data = url.searchParams.get("data");
      if (data === null) await clearApiCache(env.DB);
      else if (Object.hasOwn(DATA_CACHE_ROOTS, data)) await clearApiCacheOf(env.DB, data as keyof typeof DATA_CACHE_ROOTS);
      else return new Response("없는 자료", { status: 400 });
      return new Response("ok");
    }
    if (env.COUNT_ROWS !== "1") return app.fetch(request, env, ctx);
    const rows: Rows = { read: 0, written: 0 };
    const DB = { prepare: (sql: string) => countingStatement(env.DB.prepare(sql), rows) } as unknown as D1Database;
    const res = await app.fetch(request, { ...env, DB }, ctx);
    const headers = new Headers(res.headers);
    headers.set("x-rows-read", String(rows.read));
    headers.set("x-rows-written", String(rows.written));
    return new Response(res.body, { status: res.status, headers });
  },
};
