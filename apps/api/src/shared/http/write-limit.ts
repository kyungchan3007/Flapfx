// 공개 쓰기 경로의 반복 호출 제한 (작업 0590 · #835) — 마지막 실행이 gapMs 안이면 처리를 부르지 않음
//   마지막 실행 시각은 경로가 이미 가진 실행 기록을 넘김(새 표 없음) · 시각이 없거나 읽을 수 없으면 통과
//   동시에 들어온 요청은 기록이 남기 전이라 함께 통과할 수 있음
import type { ApiError } from "@hav/shared/errors";
import type { Context, MiddlewareHandler } from "hono";
import type { Env } from "../env";

type App = { Bindings: Env };

export type WriteLimit = {
  gapMs: number;
  lastRunAt: (env: Env) => Promise<string | null>;
  /** 제한일 때의 응답 — 없으면 429 + retry-after */
  limited?: (c: Context<App>) => Response;
};

const busy: ApiError = { error: "잠시 뒤 다시" };

export const writeLimit =
  ({ gapMs, lastRunAt, limited }: WriteLimit): MiddlewareHandler<App> =>
  async (c, next) => {
    const last = await lastRunAt(c.env);
    const left = last ? Date.parse(last) + gapMs - Date.now() : Number.NaN;
    if (!(left > 0)) return next();
    if (limited) return limited(c);
    return c.json(busy, 429, { "retry-after": String(Math.ceil(left / 1000)), "cache-control": "no-store" });
  };
