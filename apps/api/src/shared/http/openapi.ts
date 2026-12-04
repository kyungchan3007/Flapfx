// OpenAPI 문서 (작업 0474) — 슬라이스가 createRoute 로 주소를 적고 documented() 에 넘김 · 입력 검사는 그 정의의 request 스키마를 그대로 validate() 에 줌 (문서와 검사가 한 스키마)
//   라이브러리의 .openapi() 로 처리까지 붙이지 않는 이유: 미들웨어(인증 · 캐시)가 입력 검사보다 먼저 돌아 지금의 상태 코드(검사 400 → 인증)가 바뀜
//   응답 스키마는 @hav/shared 계약 그대로 (복사 금지)
import { OpenAPIHono, type RouteConfig } from "@hono/zod-openapi";
import { ApiError } from "@hav/shared/errors";
import type { z } from "zod";
import type { Env } from "../env";

export { createRoute } from "@hono/zod-openapi";

export const json = (schema: z.ZodType, description = "성공") => ({ description, content: { "application/json": { schema } } });
export const invalid = json(ApiError, "입력값이 올바르지 않음");
export const unauthorized = json(ApiError, "인증 실패");

/** 문서를 가진 앱 — 여기에 .get · .post 를 이어 붙임 · 붙이는 쪽(index.ts)의 .route() 가 문서에 앞 주소를 더해 모음 */
export function documented(...docs: RouteConfig[]) {
  const app = new OpenAPIHono<{ Bindings: Env }>();
  for (const doc of docs) app.openAPIRegistry.registerPath(doc);
  return app;
}
