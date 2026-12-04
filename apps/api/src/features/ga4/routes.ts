// GA4 유입 API — 읽기만 · 1시간 구간 캐시 (보는 사람 수와 상관없이 D1 은 구간마다 한 번 · 작업 0324)
import { kstDate } from "@hav/shared/date";
import { Ga4Report } from "@hav/shared/ga4";
import { cached } from "../../db/cache";
import { engagementSnapshots, ga4Rows } from "./store";
import { ga4Report } from "./summary";
import { createRoute, documented, json, unauthorized } from "../../shared/http/openapi";

const reportDoc = createRoute({ method: "get", path: "/", summary: "GA4 유입 (어드민 열쇠)", responses: { 200: json(Ga4Report), 401: unauthorized } });

const DAYS = 40; // 매일 읽는 28일 + 여유

export const ga4Routes = documented(reportDoc).get("/", cached({ bucketMs: 3600_000 }), async (c) => {
  const since = kstDate(new Date(Date.now() - DAYS * 86400_000));
  const [r, snapshots] = await Promise.all([ga4Rows(c.env.DB, since), engagementSnapshots(c.env.DB)]);
  return c.json(ga4Report(r.daily, r.sources, r.pages, snapshots));
});
