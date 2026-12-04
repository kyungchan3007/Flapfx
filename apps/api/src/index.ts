// Hono 앱 + 예약 실행을 한 Worker 에 (docs/architecture.md Hono 규칙)
//   여기는 묶기만: 슬라이스 라우트 연결 · /v1 과 옛 주소 · 버전 머리글 · 어드민 열쇠 · OpenAPI 문서 · 처리하지 못한 예외 · 예약 실행은 scheduled/
import type { ApiError } from "@hav/shared/errors";
import { OpenAPIHono } from "@hono/zod-openapi";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import pkg from "../package.json";
import { dbAlive } from "./db/health";
import { activityRoutes } from "./features/activity/routes";
import { adminVisitRoutes } from "./features/admin/routes";
import { airfareRoutes } from "./features/airfare/routes";
import { fxRoutes } from "./features/fx/routes";
import { ga4Routes } from "./features/ga4/routes";
import { geoRoutes } from "./features/geo/routes";
import { igRoutes } from "./features/ig/routes";
import { indicatorRoutes } from "./features/indicators/routes";
import { priceRoutes } from "./features/prices/routes";
import { signalRoutes } from "./features/signal/routes";
import { statusRoutes } from "./features/status/routes";
import { taskRoutes } from "./features/tasks/routes";
import { FX_SLOTS } from "./scheduled/cron";
import { scheduled } from "./scheduled/handler";
import type { Env } from "./shared/env";
import { adminOnlyGuard } from "./shared/http/auth";
import { createRoute, documented, json } from "./shared/http/openapi";
import { logError } from "./shared/log";

const Health = z.object({ ok: z.boolean(), service: z.string(), db: z.boolean() });
const healthDoc = createRoute({
  method: "get",
  path: "/health",
  summary: "서비스 · DB 상태",
  responses: { 200: json(Health), 503: json(Health, "DB 에 닿지 못함") },
});

/** 모든 주소 한 벌 — /v1 과 버전 없는 옛 주소가 같은 것을 씀 (옛 주소는 부르는 쪽이 모두 옮긴 뒤 따로 끔 · 작업 0474) */
const v1 = documented(healthDoc)
  .get("/health", async (c) => {
    const db = await dbAlive(c.env.DB);
    return c.json({ ok: db, service: "tripfx-api", db }, db ? 200 : 503);
  })
  .route("/fx", fxRoutes)
  .route("/signal", signalRoutes)
  .route("/prices", priceRoutes)
  .route("/indicators", indicatorRoutes)
  .route("/airfare", airfareRoutes)
  .route("/activity", activityRoutes)
  .route("/tasks", taskRoutes)
  .route("/geo", geoRoutes)
  .route("/ig", igRoutes)
  .route("/ga4", ga4Routes)
  .route("/admin-visits", adminVisitRoutes)
  // 사이트 상태 — 오늘 환율 예약 회차 (작업 0105)
  .route("/status", statusRoutes(FX_SLOTS));

const root = new OpenAPIHono<{ Bindings: Env }>();
// 모든 응답에 지금 API 버전
root.use("*", async (c, next) => {
  await next();
  c.header("x-api-version", pkg.version);
});
// 어드민 전용 경로는 어드민 Worker 의 열쇠(x-admin-key)가 있어야 답함 — 운영 사이트 경로 · POST /activity 는 그대로 (작업 0326)
root.use("*", adminOnlyGuard);
root.route("/v1", v1);
// 옛 주소 — 문서에는 넣지 않도록 보통 Hono 로 한 번 감쌈
root.route("/", new Hono<{ Bindings: Env }>().route("/", v1));
root.get("/v1/openapi.json", (c) => c.json(root.getOpenAPI31Document({ openapi: "3.1.0", info: { title: "Flapfx API", version: pkg.version } })));

export const app = root
  .onError((e, c) => {
    // 요청 쪽 잘못(예: JSON 이 아닌 본문 · Hono 검사기가 400 으로 던짐) — 서버 오류로 바꾸지 않고 그 상태로 (작업 0404)
    if (e instanceof HTTPException && e.status < 500) {
      const body: ApiError = { error: "입력값이 올바르지 않습니다" };
      return c.json(body, e.status);
    }
    // 처리하지 못한 예외 — 한 가지 모양으로 · 자세한 내용은 로그에만
    logError("request_failed", e, { method: c.req.method, path: c.req.path });
    const body: ApiError = { error: "서버 오류가 발생했습니다" };
    return c.json(body, 500);
  });

export default { fetch: app.fetch, scheduled } satisfies ExportedHandler<Env>;
