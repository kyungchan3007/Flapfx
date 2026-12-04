// 어드민 접속 기록 API (작업 0326) — 열쇠(x-admin-key)는 shared/http/auth.ts 의 adminOnlyGuard 가 앞에서 확인(index.ts 에서 모든 경로 앞)
import { AdminVisits } from "@hav/shared/admin-visits";
import { z } from "zod";
import { validate } from "../../shared/http/validate";
import { readVisits, recordVisit } from "./store";
import { adminVisitsReport, validVisitName } from "./visits";
import { createRoute, documented, invalid, json, unauthorized } from "../../shared/http/openapi";

/** 이름만 읽음 — 다른 칸(ip · userAgent · path)이 와도 쓰지 않음 · owner 는 모양이 맞으니 통과(저장은 recordVisit 이 거름) */
const VisitIn = z.object({ name: z.string().refine((n) => n === "owner" || validVisitName(n), "토큰 이름 모양이 아닙니다") });

const recordDoc = createRoute({ method: "post", path: "/", summary: "어드민 접속 기록 (어드민 열쇠)", request: { body: { required: true, content: { "application/json": { schema: VisitIn } } } }, responses: { 204: { description: "기록함" }, 400: invalid, 401: unauthorized } });
const listDoc = createRoute({ method: "get", path: "/", summary: "어드민 접속 기록 읽기 (어드민 열쇠)", responses: { 200: json(AdminVisits), 401: unauthorized } });

export const adminVisitRoutes = documented(recordDoc, listDoc)
  .post("/", validate("json", VisitIn), async (c) => {
    await recordVisit(c.env.DB, c.req.valid("json").name, new Date().toISOString());
    return c.body(null, 204);
  })
  .get("/", async (c) => c.json(adminVisitsReport(await readVisits(c.env.DB))));
