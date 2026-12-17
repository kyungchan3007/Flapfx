// 작업 목록 API — 읽기만 (쓰기는 GitHub Actions 가 D1 에 바로) · 모양은 @hav/shared/tasks
import { TasksSummary } from "@hav/shared/tasks";
import type { MiddlewareHandler } from "hono";
import { TASKS_BUCKET_MS } from "./cache-paths";
import { taskRows } from "./store";
import { summarize } from "./summary";
import { cached } from "../../db/cache";
import { createRoute, documented, json } from "../../shared/http/openapi";

const tasksDoc = createRoute({ method: "get", path: "/", summary: "작업 목록", responses: { 200: json(TasksSummary) } });

// cache-control 은 캐시 앞에서 붙임 — 캐시에서 답하면 핸들러가 돌지 않으므로 (작업 0607)
const cacheControl: MiddlewareHandler = async (c, next) => {
  await next();
  if (c.res.status === 200) c.res.headers.set("cache-control", "public, max-age=60");
};

export const taskRoutes = documented(tasksDoc).get("/", cacheControl, cached({ bucketMs: TASKS_BUCKET_MS }), async (c) => {
  const { rows, snagRows, snapshots } = await taskRows(c.env.DB);
  return c.json(summarize(rows, snagRows, snapshots));
});
