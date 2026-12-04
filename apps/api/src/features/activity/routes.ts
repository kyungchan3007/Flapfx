// 실시간 작업 기록 API — 읽기는 누구나 · 쓰기는 ACTIVITY_TOKEN (에이전트 훅만) · 모양은 @hav/shared/activity
import { ActivityEvent, ActivityIn, ActivityList, ActivityQuery } from "@hav/shared/activity";
import { activityToken } from "../../shared/http/auth";
import { validate } from "../../shared/http/validate";
import { d1ActivityStore } from "./store";
import { createRoute, documented, invalid, json, unauthorized } from "../../shared/http/openapi";

const listDoc = createRoute({ method: "get", path: "/", summary: "에이전트 작업 기록 (어드민 열쇠)", request: { query: ActivityQuery }, responses: { 200: json(ActivityList), 400: invalid, 401: unauthorized } });
const addDoc = createRoute({ method: "post", path: "/", summary: "작업 기록 쓰기 (에이전트 훅 토큰)", request: { body: { required: true, content: { "application/json": { schema: ActivityIn } } } }, responses: { 201: json(ActivityEvent, "저장됨"), 400: invalid, 401: unauthorized } });

export const activityRoutes = documented(listDoc, addDoc)
  .get("/", validate("query", listDoc.request.query), async (c) => {
    const { limit, after } = c.req.valid("query");
    const body: ActivityList = { events: await d1ActivityStore(c.env.DB).list(limit, after) };
    // 몇 초마다 불리므로 짧게만 캐시
    c.header("cache-control", "public, max-age=3");
    return c.json(body);
  })
  .post("/", activityToken, validate("json", ActivityIn), async (c) => {
    const event = await d1ActivityStore(c.env.DB).add(c.req.valid("json"), new Date().toISOString());
    return c.json(event, 201);
  });
