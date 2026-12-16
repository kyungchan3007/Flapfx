// 환율 API — 읽기는 누구나 · 수집은 관리 토큰이 있을 때만 · 요청 · 응답 모양은 @hav/shared/fx
import { CollectResult, CollectQuery, CurrencyParam, FxChanges, FxChangesQuery, FxHistory, FxHistoryBuckets, FxHistoryQuery, FxLatest } from "@hav/shared/fx";
import { isoDaysBefore, kstDate } from "@hav/shared/date";
import { createMiddleware } from "hono/factory";
import { z } from "zod";
import type { Env } from "../../shared/env";
import { adminToken } from "../../shared/http/auth";
import { cached } from "../../db/cache";
import { validate } from "../../shared/http/validate";
import { changesOf } from "./changes";
import { backfillFx } from "./collect/backfill";
import { collectDay } from "./collect/collect";
import { ENSURE_GAP_MS, ensureToday, ensureWindow } from "./collect/ensure";
import { ensureDeps, fxDeps } from "./deps";
import { historyBuckets } from "./history";
import { d1RateStore, lastFxRunAt, latestRates, rateHistory, ratesSince } from "./store";
import { createRoute, documented, invalid, json, unauthorized } from "../../shared/http/openapi";
import { writeLimit } from "../../shared/http/write-limit";

// 공개 경로의 수집 결과 — 계약(@hav/shared)에 없는 모양이라 여기에 (출처 메시지는 넣지 않음)
//   출처별(수출입은행 · ECOS) 결과 · 건너뛴 출처는 null (작업 0526)
const PartResult = z.object({ status: z.enum(["ok", "empty", "error"]), rows: z.number().int().nonnegative() }).nullable();
const Rebuild = z.enum(["requested", "no-hook", "failed", "not-needed"]);
const EnsureToday = z.union([
  z.object({ done: z.literal(false), why: z.enum(["weekend", "too-early", "recent-run"]) }),
  z.object({ done: z.literal(true), skipped: z.literal(true) }),
  z.object({ done: z.literal(true), koreaexim: PartResult, ecos: PartResult, rebuild: Rebuild }),
]);
// 한 번 채우기 결과 — 출처별 받은 줄 수만 (키 · 응답 글 없음)
const BackfillResult = z.object({
  ecos: z.object({ status: z.enum(["ok", "empty", "error"]), rows: z.number().int().nonnegative() }),
  koreaexim: z.array(z.object({ date: z.string(), status: z.enum(["ok", "empty", "error"]), rows: z.number().int().nonnegative() })),
  rebuild: Rebuild,
});

const latestDoc = createRoute({ method: "get", path: "/latest", summary: "최근 환율", responses: { 200: json(FxLatest) } });
const changesDoc = createRoute({ method: "get", path: "/changes", summary: "통화별 기간 변화", request: { query: FxChangesQuery }, responses: { 200: json(FxChanges), 400: invalid } });
const historyDoc = createRoute({ method: "get", path: "/{currency}/history", summary: "통화 하나의 환율 흐름", request: { params: CurrencyParam, query: FxHistoryQuery }, responses: { 200: json(z.union([FxHistory, FxHistoryBuckets])), 400: invalid } });
const ensureDoc = createRoute({ method: "post", path: "/ensure-today", summary: "오늘 환율이 없으면 수집", responses: { 200: json(EnsureToday) } });
const backfillDoc = createRoute({ method: "post", path: "/backfill", summary: "한 번 채우기 · ECOS 세 통화 1년치 + 예비 두 날 다시 받기 (관리 토큰 · 토큰 설정이 없으면 404)", responses: { 200: json(BackfillResult), 401: unauthorized, 404: { description: "관리 토큰 미설정" } } });
const collectDoc = createRoute({ method: "post", path: "/collect", summary: "날짜 지정 수집 (관리 토큰 · 토큰 설정이 없으면 404)", request: { query: CollectQuery }, responses: { 200: json(CollectResult), 400: invalid, 401: unauthorized, 404: { description: "관리 토큰 미설정" } } });

const NO_STORE = { "cache-control": "no-store" };

// 오늘 값 메우기 — 시간 확인(주말 · 11:30 전)이 20분 제한보다 먼저
const fxWindow = createMiddleware<{ Bindings: Env }>(async (c, next) => {
  const why = ensureWindow(new Date());
  if (why) return c.json({ done: false as const, why }, 200, NO_STORE);
  await next();
});
const fxLimit = writeLimit({ gapMs: ENSURE_GAP_MS, lastRunAt: (env) => lastFxRunAt(env.DB), limited: (c) => c.json({ done: false as const, why: "recent-run" as const }, 200, NO_STORE) });

export const fxRoutes = documented(latestDoc, changesDoc, historyDoc, ensureDoc, collectDoc, backfillDoc)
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
    const { days, res } = c.req.valid("query");
    const since = isoDaysBefore(days);
    const rates = await rateHistory(c.env.DB, currency, since);
    if (res !== "day") return c.json(historyBuckets(currency, since, res, rates));
    const body: FxHistory = { currency, since, rates };
    return c.json(body);
  })
  // 오늘 환율이 없으면 수집 — 예약(cron)이 안 돌아도 GitHub Actions 가 불러 메움 (작업 0106) · 토큰 없이 · 20분에 한 번까지
  .post("/ensure-today", fxWindow, fxLimit, async (c) => {
    const r = await ensureToday(ensureDeps(c.env));
    // 결과에는 출처 메시지를 넣지 않음 (공개 경로)
    const part = (p: { status: "ok" | "empty" | "error"; rows: number } | null) => (p ? { status: p.status, rows: p.rows } : null);
    return c.json(r.done && !r.skipped ? { done: true as const, koreaexim: part(r.koreaexim), ecos: part(r.ecos), rebuild: r.rebuild } : r, 200, NO_STORE);
  })
  // 과거 날짜 채우기 · 수동 재수집 — ADMIN_TOKEN 이 없으면 경로 자체가 없는 것처럼 (404)
  .post("/collect", validate("query", collectDoc.request.query), adminToken, async (c) => {
    const date = c.req.valid("query").date ?? kstDate();
    const body: CollectResult = await collectDay(d1RateStore(c.env.DB), date, { koreaeximKey: c.env.KOREAEXIM_KEY });
    return c.json(body);
  })
  // 배포 뒤 한 번 — ECOS 세 통화 1년치 · 예비로 남은 두 날 수출입은행 값으로 (작업 0526) · 다시 불러도 같은 결과
  .post("/backfill", adminToken, async (c) => {
    const body = await backfillFx({ ...fxDeps(c.env), today: kstDate() });
    return c.json(body);
  });
