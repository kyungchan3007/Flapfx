// 어드민 접속 기록 API (작업 0326) — 열쇠(x-admin-key)는 shared/http/auth.ts 의 adminOnlyGuard 가 앞에서 확인(index.ts 에서 모든 경로 앞)
import { Hono } from "hono";
import { z } from "zod";
import type { Env } from "../../shared/env";
import { validate } from "../../shared/http/validate";
import { readVisits, recordVisit } from "./store";
import { adminVisitsReport, validVisitName } from "./visits";

/** 이름만 읽음 — 다른 칸(ip · userAgent · path)이 와도 쓰지 않음 · owner 는 모양이 맞으니 통과(저장은 recordVisit 이 거름) */
const VisitIn = z.object({ name: z.string().refine((n) => n === "owner" || validVisitName(n), "토큰 이름 모양이 아닙니다") });

export const adminVisitRoutes = new Hono<{ Bindings: Env }>()
  .post("/", validate("json", VisitIn), async (c) => {
    await recordVisit(c.env.DB, c.req.valid("json").name, new Date().toISOString());
    return c.body(null, 204);
  })
  .get("/", async (c) => c.json(adminVisitsReport(await readVisits(c.env.DB))));
