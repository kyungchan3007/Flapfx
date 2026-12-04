// OpenAPI 문서 (작업 0474) — 슬라이스가 createRoute 로 주소를 적고 documented() 에 넘김 · 입력 검사는 그 정의의 request 스키마를 그대로 validate() 에 줌 (문서와 검사가 한 스키마)
//   라이브러리의 .openapi() 로 처리까지 붙이지 않는 이유: 미들웨어(인증 · 캐시)가 입력 검사보다 먼저 돌아 지금의 상태 코드(검사 400 → 인증)가 바뀜
//   응답 스키마는 @hav/shared 계약 그대로 (복사 금지)
import { OpenAPIHono, type RouteConfig } from "@hono/zod-openapi";
import { ApiError } from "@hav/shared/errors";
import { z } from "zod";
import type { Env } from "../env";

/** OpenAPI 3.1 의 스키마는 JSON Schema 그대로 */
type JsonSchema = Record<string, unknown>;

export { createRoute } from "@hono/zod-openapi";

/** 응답 스키마는 계약에서 "내보내는 모양"으로 — 라이브러리 기본 변환은 .default() 칸을 선택으로 적지만 서버는 늘 보냄 · 모르는 칸 금지(additionalProperties: false)는 뺌(칸 추가는 minor) */
const sent = (schema: z.ZodType) => {
  const { $schema: _, ...body } = z.toJSONSchema(schema, {
    io: "output",
    unrepresentable: "any",
    override: ({ jsonSchema }) => {
      if (jsonSchema.additionalProperties === false) delete jsonSchema.additionalProperties;
    },
  });
  return body as JsonSchema;
};

export const json = (schema: z.ZodType, description = "성공") => ({ description, content: { "application/json": { schema: sent(schema) } } });
export const invalid = json(ApiError, "입력값이 올바르지 않음");
export const unauthorized = json(ApiError, "인증 실패");

/** 문서를 가진 앱 — 여기에 .get · .post 를 이어 붙임 · 붙이는 쪽(index.ts)의 .route() 가 문서에 앞 주소를 더해 모음 */
export function documented(...docs: RouteConfig[]) {
  const app = new OpenAPIHono<{ Bindings: Env }>();
  for (const doc of docs) app.openAPIRegistry.registerPath(doc);
  return app;
}
