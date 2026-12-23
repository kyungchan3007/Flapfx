// 읽기 응답 캐시 (api_cache) — 사이트 빌드는 매번 통화 수십 개의 1년치 · 신호를 받음 (작업 0083)
//   2026-10-29 빌드 수십 번에 D1 하루 읽기 한도(500만 줄)를 넘겨 API 가 멈춤 → 같은 날 · 같은 코드 · 같은 자료면 저장한 응답 한 줄만 읽음
//   키 = 배포 버전 | UTC 날짜 | 경로?쿼리 — 쿼리는 입력 검사(validate)를 통과한 값만 (모르는 값을 붙여 캐시를 지나치지 못하게 · 작업 0625) · 코드를 새로 배포하거나 날짜가 바뀌면(신호 · 1년치의 "오늘 기준") 새 키
//   자료를 저장하면 그 자료가 들어가는 응답만 비움 (clearApiCacheOf · DATA_CACHE_ROOTS · 작업 0637) → 새 자료가 바로 보이고 상관없는 응답은 남음
//     자료를 읽는 캐시 경로를 더하면 표에도 더함 (빠지면 하루 동안 낡은 값)
//   캐시가 고장 나도(표 없음 · 오류) 원래대로 DB 를 읽어 응답함 — 캐시 때문에 API 가 멈추지 않게
import type { MiddlewareHandler } from "hono";
import type { Env } from "../shared/env";

type QueryValues = Record<string, string | number | boolean | undefined>;

/** 인코딩만 다른 경로(/%73ignal)를 같은 글자로 */
const decodedPath = (url: string) => {
  const { pathname } = new URL(url);
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
};

export const cacheKey = (version: string, day: string, url: string, query: QueryValues = {}) => {
  const search = new URLSearchParams();
  for (const name of Object.keys(query).sort()) if (query[name] !== undefined) search.set(name, String(query[name]));
  return `${version}|${day}|${decodedPath(url)}${search.size > 0 ? `?${search}` : ""}`;
};

const today = () => new Date().toISOString().slice(0, 10);

/** 지금이 속한 구간 — 하루(기본) 또는 bucketMs 단위 (예: 5분) */
const bucketOf = (bucketMs?: number) => (bucketMs ? new Date(Math.floor(Date.now() / bucketMs) * bucketMs).toISOString().slice(0, 16) : today());

/** GET 응답 캐시 — 200 만 저장 · 응답 머리에 x-cache: hit | miss
 *  쿼리를 받는 경로는 validate("query", …) 를 앞에 두고 처리기도 c.req.valid("query") 만 읽음 — 검사기가 없으면 쿼리는 키에 안 들어감 (그대로 읽는 것은 eslint.config.mjs 가 막음 · 작업 0626)
 *  bucketMs: 하루보다 자주 바뀌는 응답(사이트 상태 · 작업 0105)은 그 구간마다 새로 — 보는 사람이 많아도 구간마다 D1 을 한 번만 */
export function cached(opts: { bucketMs?: number } = {}): MiddlewareHandler<{ Bindings: Env }> {
  return async (c, next) => {
    const checkedQuery = () => c.req.valid("query" as never) as QueryValues | undefined;
    const query = checkedQuery();
    const key = cacheKey(c.env.CF_VERSION_METADATA?.id ?? "dev", bucketOf(opts.bucketMs), c.req.url, query);
    const hit = await safe(() => c.env.DB.prepare("select body from api_cache where key = ?").bind(key).first<{ body: string }>());
    if (hit) return c.body(hit.body, 200, { "content-type": "application/json; charset=UTF-8", "x-cache": "hit" });
    await next();
    if (c.res.status !== 200) return;
    if (checkedQuery() !== query) return; // 쿼리 검사가 캐시보다 뒤에 있음 → 이름에 값이 빠졌으므로 저장하지 않음 (작업 0626)
    const body = await c.res.clone().text();
    await safe(() => c.env.DB.prepare("insert or replace into api_cache (key, body, saved_at) values (?, ?, ?)").bind(key, body, new Date().toISOString()).run());
    c.res.headers.set("x-cache", "miss");
  };
}

// 작업 목록 응답 캐시 (작업 0607) — 경로 · 활동 기록 · 동기화 스크립트가 함께 씀 (도메인끼리 가져오지 않으므로 db 에 둠)
//   구간 5분: 동기화 · 막힘 기록은 바로 지우므로 구간은 "놓친 변경의 최대 지연"만 정함 (상태 API 와 같음)
//   경로 둘: 같은 응답이 /v1/tasks 와 옛 주소 /tasks 로 나감 → 키가 둘
export const TASKS_BUCKET_MS = 5 * 60_000;
export const TASKS_CACHE_PATHS = ["/v1/tasks", "/tasks"] as const;

// LIKE 패턴 글자: 경로 안의 \ % _ 는 글자 그대로 (escape '\') · 앞의 % 는 와일드카드
const likeLiteral = (path: string, tail: string) => `'%|${path.replace(/[\\%_]/g, "\\$&").replaceAll("'", "''")}${tail}' escape '\\'`;

const matching = (paths: readonly string[], tails: readonly string[]) => paths.flatMap((p) => tails.map((t) => `key like ${likeLiteral(p, t)}`)).join(" or ");

const deleteWhere = (paths: readonly string[]) => `delete from api_cache where ${matching(paths, ["", "?%"])}`;

/** 지정한 경로(쿼리 붙은 것 포함)의 키만 지우는 SQL — 키 = `버전|구간|경로?쿼리`
 *  `%|/tasks` 는 `|/v1/tasks` · `|/tasks-x` 로 끝나는 키를 고르지 않음 (경로 앞은 `|` · 끝은 경로 끝 또는 `?`)
 *  동기화 스크립트도 같은 SQL 을 씀 — 이 파일은 타입 import 만 유지 (node strip-types) */
export const clearApiCacheForSql = (paths: readonly string[]) => `${deleteWhere(paths)};\n`;

/** 지정한 경로의 캐시만 지움 — 한 응답이 바뀔 때(작업 목록). 실패해도 던지지 않음 */
export async function clearApiCacheFor(d1: D1Database, paths: readonly string[]) {
  await safe(() => d1.prepare(deleteWhere(paths)).run());
}

// 자료 → 그 자료가 들어가는 응답의 뿌리 (작업 0637) — 신호는 환율로 계산 · 상태는 최근 환율 날짜와 수집 기록(fetch_runs)을 읽음
export const DATA_CACHE_ROOTS = {
  fx: ["/fx", "/signal", "/status"], // fx_rates
  indicators: ["/indicators", "/status"], // indicator_points
  prices: ["/prices", "/status"], // price_levels · imf_price_levels
  airfare: ["/airfare", "/status"], // airfare_calendar
} as const satisfies Record<string, readonly string[]>;

/** 저장한 자료의 응답만 지움 — 뿌리마다 /v1 주소와 옛 주소 · 뿌리 자체 · 쿼리 · 아래 경로. 실패해도 던지지 않음
 *  지난 날짜에 저장한 줄도 함께 지움 — 키에 날짜가 들어 다시 쓰이지 않는데, 전체를 비우지 않으면 치울 곳이 없음 */
export async function clearApiCacheOf(d1: D1Database, data: keyof typeof DATA_CACHE_ROOTS) {
  const paths = DATA_CACHE_ROOTS[data].flatMap((root) => [`/v1${root}`, root]);
  await safe(() => d1.prepare(`delete from api_cache where ${matching(paths, ["", "?%", "/%"])} or saved_at < ?`).bind(today()).run());
}

/** 모든 캐시를 지움 — 부하 시험이 "전체 비움"(작업 0637 이전)을 재현할 때만 */
export async function clearApiCache(d1: D1Database) {
  await safe(() => d1.prepare("delete from api_cache").run());
}

async function safe<T>(f: () => Promise<T>): Promise<T | null> {
  try {
    return await f();
  } catch {
    return null;
  }
}
