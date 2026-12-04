// 시계열 API — 읽기 전용 (쓰기 · 수집 경로 없음 · 수집은 예약 실행만) · 작업 0163
import { IndicatorParam, IndicatorQuery, IndicatorSeries } from "@hav/shared/indicators";
import { cached } from "../../db/cache";
import { validate } from "../../shared/http/validate";
import { recentPoints } from "./store";
import { createRoute, documented, invalid, json } from "../../shared/http/openapi";

const seriesDoc = createRoute({ method: "get", path: "/{series}", summary: "공용 시계열", request: { params: IndicatorParam, query: IndicatorQuery }, responses: { 200: json(IndicatorSeries), 400: invalid } });

export const indicatorRoutes = documented(seriesDoc).get("/:series", validate("param", seriesDoc.request.params), validate("query", seriesDoc.request.query), cached(), async (c) => {
  const { series } = c.req.valid("param");
  const { limit } = c.req.valid("query");
  const body: IndicatorSeries = { series, points: await recentPoints(c.env.DB, series, limit) };
  return c.json(body);
});
