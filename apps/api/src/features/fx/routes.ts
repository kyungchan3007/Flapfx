// 환율 API — 읽기는 누구나 · 수집은 관리 토큰이 있을 때만 · 요청 · 응답 모양은 @hav/shared/fx
import { CollectResult, CollectQuery, CurrencyParam, FxChanges, FxChangesQuery, FxHistory, FxHistoryQuery, FxLatest } from "@hav/shared/fx";
import { isoDaysBefore, kstDate } from "@hav/shared/date";
import { z } from "zod";
import { adminToken } from "../../shared/http/auth";
import { cached } from "../../db/cache";
import { validate } from "../../shared/http/validate";
import { changesOf } from "./changes";
import { collectDay } from "./collect/collect";
import { ensureToday } from "./collect/ensure";
import { ensureDeps } from "./deps";
import { d1RateStore, latestRates, rateHistory, ratesSince } from "./store";
import { createRoute, documented, invalid, json, unauthorized } from "../../shared/http/openapi";

// 공개 경로의 수집 결과 — 계약(@hav/shared)에 없는 모양이라 여기에 (출처 메시지는 넣지 않음)
const EnsureToday = z.union([
  z.object({ done: z.literal(false), why: z.enum(["weekend", "too-early", "recent-run"]) }),
  z.object({ done: z.literal(true), skipped: z.literal(true) }),
  z.object({ done: z.literal(true), status: z.enum(["ok", "empty", "error"]), rows: z.number().int().nonnegative(), rebuild: z.enum(["requested", "no-hook", "failed", "not-needed"]) }),
]);

const latestDoc = createRoute({ method: "get", path: "/latest", summary: "최근 환율", responses: { 200: json(FxLatest) } });
const changesDoc = createRoute({ method: "get", path: "/changes", summary: "통화별 기간 변화", request: { query: FxChangesQuery }, responses: { 200: json(FxChanges), 400: invalid } });
const historyDoc = createRoute({ method: "get", path: "/{currency}/history", summary: "통화 하나의 환율 흐름", request: { params: CurrencyParam, query: FxHistoryQuery }, responses: { 200: json(FxHistory), 400: invalid } });
const ensureDoc = createRoute({ method: "post", path: "/ensure-today", summary: "오늘 환율이 없으면 수집", responses: { 200: json(EnsureToday) } });
const collectDoc = createRoute({ method: "post", path: "/collect", summary: "날짜 지정 수집 (관리 토큰 · 토큰 설정이 없으면 404)", request: { query: CollectQuery }, responses: { 200: json(CollectResult), 400: invalid, 401: unauthorized, 404: { description: "관리 토큰 미설정" } } });

export const fxRoutes = documented(latestDoc, changesDoc, historyDoc, ensureDoc, collectDoc)
  .get("/latest", cached(), async (c) => {
    const body: FxLatest = await latestRates(c.env.DB);
    return c.json(body);
  })
  // 통화마다 기간 변화율 — 홈 통화 칸 (작업 0096)
  .get("/changes", validate("query", changesDoc.request.query), cached(), async (c) => {
    const { days } = c.req.valid("query");
    const since = isoDaysBefore(days);
    const body: FxChanges = { days, since, changes: changesOf(await ratesSince(c.env.DB, since)) };
    return c.json(body);
  })
  .get("/:currency/history", validate("param", historyDoc.request.params), validate("query", historyDoc.request.query), cached(), async (c) => {
    const { currency } = c.req.valid("param");
    const { days } = c.req.valid("query");
    const since = isoDaysBefore(days);
    const body: FxHistory = { currency, since, rates: await rateHistory(c.env.DB, currency, since) };
    return c.json(body);
  })
  // 오늘 환율이 없으면 수집 — 예약(cron)이 안 돌아도 GitHub Actions 가 불러 메움 (작업 0106) · 토큰 없이 · 20분에 한 번까지
  .post("/ensure-today", async (c) => {
    const r = await ensureToday(ensureDeps(c.env));
    // 결과에는 출처 메시지를 넣지 않음 (공개 경로)
    return c.json(r.done && !r.skipped ? { done: true, status: r.status, rows: r.rows, rebuild: r.rebuild } : r, 200, { "cache-control": "no-store" });
  })
  // 과거 날짜 채우기 · 수동 재수집 — ADMIN_TOKEN 이 없으면 경로 자체가 없는 것처럼 (404)
  .post("/collect", validate("query", collectDoc.request.query), adminToken, async (c) => {
    const date = c.req.valid("query").date ?? kstDate();
    const body: CollectResult = await collectDay(d1RateStore(c.env.DB), date, { koreaeximKey: c.env.KOREAEXIM_KEY });
    return c.json(body);
  });
