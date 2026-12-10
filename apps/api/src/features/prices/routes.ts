// 물가 API — 읽기는 누구나 · 수집은 관리 토큰 · 요청 · 응답 모양은 @hav/shared/prices
import { LevelsQuery, PriceCollectResult, PriceLevels } from "@hav/shared/prices";
import { adminToken } from "../../shared/http/auth";
import { cached } from "../../db/cache";
import { validate } from "../../shared/http/validate";
import { collectPriceLevels } from "./collect";
import { priceLevelsOf } from "./levels";
import { allLevels, d1PriceStore, imfLevels } from "./store";
import { createRoute, documented, invalid, json, unauthorized } from "../../shared/http/openapi";

const levelsDoc = createRoute({ method: "get", path: "/levels", summary: "나라별 물가 수준", request: { query: LevelsQuery }, responses: { 200: json(PriceLevels), 400: invalid } });
const collectDoc = createRoute({ method: "post", path: "/collect", summary: "물가 수집 (관리 토큰 · 토큰 설정이 없으면 404)", responses: { 200: json(PriceCollectResult), 401: unauthorized, 404: { description: "관리 토큰 미설정" } } });

export const priceRoutes = documented(levelsDoc, collectDoc)
  .get("/levels", validate("query", levelsDoc.request.query), cached(), async (c) => {
    const [rows, imfRows] = await Promise.all([allLevels(c.env.DB), imfLevels(c.env.DB)]);
    const body: PriceLevels = priceLevelsOf(c.req.valid("query").base, rows, imfRows);
    return c.json(body);
  })
  .post("/collect", adminToken, async (c) => {
    const body: PriceCollectResult = await collectPriceLevels(d1PriceStore(c.env.DB));
    return c.json(body);
  });
