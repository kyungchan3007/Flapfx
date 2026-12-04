// 인증 — 이 파일 한 곳에서만 인증 머리글을 읽는다 (작업 0404 · role-boundary 검사)
//   관리 쓰기(ADMIN_TOKEN) · 에이전트 훅(ACTIVITY_TOKEN): Bearer 토큰 · 값이 설정 안 됐으면 경로가 없는 것처럼 404
//   어드민 전용 읽기(ADMIN_API_KEY · 작업 0326): x-admin-key · 어드민 Worker(@hav/edge BFF)만 붙임 · 없으면 닫힘(401)
//   세 값은 서로 다르다
import type { ApiError } from "@hav/shared/errors";
import type { MiddlewareHandler } from "hono";
import type { Env } from "../env";

type Guard = MiddlewareHandler<{ Bindings: Env }>;

/** 길이와 상관없이 같은 시간이 걸리는 비교 (토큰 추측 방지) */
export function sameToken(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

const denied: ApiError = { error: "인증 실패" };

/** Bearer 토큰 — 값이 설정 안 됐으면 404(경로가 없는 것처럼) · 틀리면 401 */
export const bearer =
  (tokenOf: (env: Env) => string | undefined): Guard =>
  async (c, next) => {
    const token = tokenOf(c.env);
    if (!token) return c.notFound();
    if (!sameToken(c.req.header("authorization") ?? "", `Bearer ${token}`)) return c.json(denied, 401);
    await next();
  };

/** 과거 날짜 채우기 · 수동 재수집 */
export const adminToken = bearer((env) => env.ADMIN_TOKEN);
/** 실시간 작업 기록 쓰기 — 에이전트 훅만 */
export const activityToken = bearer((env) => env.ACTIVITY_TOKEN);

/** 어드민 전용 열쇠 — x-admin-key 가 ADMIN_API_KEY 와 같을 때만 · 값이 없으면 닫힘 */
export const requireAdminKey: Guard = async (c, next) => {
  const key = c.env.ADMIN_API_KEY;
  if (!key || !sameToken(c.req.header("x-admin-key") ?? "", key)) return c.json(denied, 401);
  await next();
};

/** 어드민 전용 경로 — 운영 BFF 가 쓰지 않는 읽기 경로 + 접속 기록(읽기 · 쓰기 모두) · /tasks 는 공개 저장소 PR 제목 자료라 뺌 */
const READ_ONLY_PATHS = /^\/(activity|geo|ga4|ig|status)(\/|$)/;
const VISITS_PATH = /^\/admin-visits(\/|$)/;

/** 버전 접두(/v1)를 뗀 경로 — 접두 처리는 여기 한 곳 (옛 주소와 /v1 에 같은 열쇠 · 작업 0474) */
const unversioned = (path: string) => path.replace(/^\/v1(?=\/|$)/, "");

/** 모든 경로 앞에 한 번 — 어드민 전용 경로만 열쇠를 요구 (POST /activity 는 ACTIVITY_TOKEN 그대로) */
export const adminOnlyGuard: Guard = async (c, next) => {
  const path = unversioned(c.req.path);
  const read = c.req.method === "GET" || c.req.method === "HEAD";
  if (VISITS_PATH.test(path) || (read && READ_ONLY_PATHS.test(path))) return requireAdminKey(c, next);
  await next();
};
