// 물가 API — 읽기는 누구나 · 수집은 관리 토큰 · 요청 · 응답 모양은 @hav/shared/prices
import { LevelsQuery, type PriceCollectResult, type PriceLevels } from "@hav/shared/prices";
import { Hono } from "hono";
import { adminToken } from "../../shared/http/auth";
import { cached } from "../../db/cache";
import type { Env } from "../../shared/env";
import { validate } from "../../shared/http/validate";
import { collectPriceLevels } from "./collect";
import { relativeLevels } from "./levels";
import { allLevels, d1PriceStore } from "./store";

export const priceRoutes = new Hono<{ Bindings: Env }>()
  .get("/levels", validate("query", LevelsQuery), cached(), async (c) => {
    const body: PriceLevels = relativeLevels(c.req.valid("query").base, await allLevels(c.env.DB));
    return c.json(body);
  })
  .post("/collect", adminToken, async (c) => {
    const body: PriceCollectResult = await collectPriceLevels(d1PriceStore(c.env.DB));
    return c.json(body);
  });
