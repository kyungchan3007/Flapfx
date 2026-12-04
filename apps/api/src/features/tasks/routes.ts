// 작업 목록 API — 읽기만 (쓰기는 GitHub Actions 가 D1 에 바로) · 모양은 @hav/shared/tasks
import { TasksSummary } from "@hav/shared/tasks";
import { taskRows } from "./store";
import { summarize } from "./summary";
import { createRoute, documented, json } from "../../shared/http/openapi";

const tasksDoc = createRoute({ method: "get", path: "/", summary: "작업 목록", responses: { 200: json(TasksSummary) } });

export const taskRoutes = documented(tasksDoc).get("/", async (c) => {
  const { rows, snagRows, snapshots } = await taskRows(c.env.DB);
  c.header("cache-control", "public, max-age=60");
  return c.json(summarize(rows, snagRows, snapshots));
});
