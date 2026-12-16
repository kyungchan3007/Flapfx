// 작업 0474 (#611) — 모든 주소 /v1 + 옛 주소 같은 응답 · 어드민 열쇠 · x-api-version · /v1/openapi.json
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { AdminVisits } from "@hav/shared/admin-visits";
import { ActivityEvent, ActivityList } from "./features/activity/contract";
import { AirfareCalendar } from "@hav/shared/airfare";
import { CollectResult, FxChanges, FxHistory, FxHistoryBuckets, FxLatest } from "@hav/shared/fx";
import { Ga4Report } from "@hav/shared/ga4";
import { GeoReport } from "@hav/shared/geo";
import { IgReport } from "@hav/shared/ig";
import { IndicatorSeries } from "@hav/shared/indicators";
import { PriceCollectResult, PriceLevels } from "@hav/shared/prices";
import { CurrencySignal, SignalList } from "@hav/shared/signal";
import { SiteStatus } from "@hav/shared/status";
import { TasksSummary } from "@hav/shared/tasks";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { app } from "./index";
import type { Env } from "./shared/env";

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url).href), "utf8");
const pkg = JSON.parse(read("../package.json")) as { version: string };

/** 빈 자료만 돌려주는 가짜 D1 */
const emptyDb = () => {
  const stmt = {
    bind: () => stmt,
    all: async () => ({ results: [], success: true, meta: {} }),
    raw: async () => [],
    first: async () => null,
    run: async () => ({ results: [], success: true, meta: { changes: 0 } }),
  };
  return { prepare: () => stmt, batch: async (l: unknown[]) => l.map(() => ({ results: [], success: true, meta: {} })) } as unknown as D1Database;
};
const KEYS = { ADMIN_API_KEY: "admin-key", ADMIN_TOKEN: "admin-token", ACTIVITY_TOKEN: "act-token" };
const env = (extra: Record<string, unknown> = {}) => ({ DB: emptyDb(), ...KEYS, ...extra }) as unknown as Env;
const call = async (path: string, init: RequestInit = {}, e: Env = env()) => {
  const res = await app.request(path, init, e);
  return { status: res.status, text: await res.text(), version: res.headers.get("x-api-version"), cache: res.headers.get("cache-control") };
};

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-04T03:00:00Z"));
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 503 })); // 바깥 출처를 부르지 않음
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

type Req = [method: string, path: string, headers?: Record<string, string>, body?: string];
const admin = { "x-admin-key": "admin-key" };
const REQUESTS: Req[] = [
  ["GET", "/health"],
  ["GET", "/fx/latest"],
  ["GET", "/fx/changes?days=30"],
  ["GET", "/fx/changes?days=1"],
  ["GET", "/fx/usd/history?days=30"],
  ["GET", "/fx/US/history"],
  ["POST", "/fx/ensure-today"],
  ["POST", "/fx/collect"],
  ["POST", "/fx/collect?date=2026-02-30", { authorization: "Bearer admin-token" }],
  ["GET", "/signal"],
  ["GET", "/signal/JPY"],
  ["GET", "/signal/12"],
  ["GET", "/prices/levels?base=KOR"],
  ["GET", "/prices/levels?base=KO"],
  ["POST", "/prices/collect"],
  ["GET", "/indicators/kcs-import:USD?limit=26"],
  ["GET", "/indicators/bad"],
  ["GET", "/airfare/calendar"],
  ["GET", "/activity", admin],
  ["POST", "/activity", { "content-type": "application/json" }, "{}"],
  ["POST", "/activity", { authorization: "Bearer act-token", "content-type": "application/json" }, "not json"],
  ["GET", "/tasks"],
  ["GET", "/geo", admin],
  ["GET", "/ig", admin],
  ["GET", "/ga4", admin],
  ["GET", "/status", admin],
  ["GET", "/admin-visits", admin],
  ["POST", "/admin-visits", { ...admin, "content-type": "application/json" }, '{"name":"owner"}'],
  ["GET", "/no-such-path"],
];

describe("/v1 과 옛 주소가 같은 응답", () => {
  it.each(REQUESTS)("%s %s", async (method, path, headers, body) => {
    const init = { method, headers, body };
    const old = await call(path, init);
    const v1 = await call(`/v1${path}`, init);
    expect({ status: v1.status, text: v1.text, cache: v1.cache }).toEqual({ status: old.status, text: old.text, cache: old.cache });
    if (path !== "/no-such-path") expect(old.status, "옛 주소가 답함").not.toBe(404);
  });

  it("ADMIN_TOKEN 이 없으면 /v1 관리 경로도 404 · 토큰이 있으면 틀린 값은 401", async () => {
    for (const p of ["/v1/fx/collect", "/v1/prices/collect"]) {
      expect((await call(p, { method: "POST" }, env({ ADMIN_TOKEN: undefined }))).status, p).toBe(404);
      expect((await call(p, { method: "POST", headers: { authorization: "Bearer nope" } })).status, p).toBe(401);
    }
  });
});

describe("어드민 전용 경로 — /v1 에도 열쇠 (보안)", () => {
  const GUARDED: [string, string][] = [
    ...["/activity", "/geo", "/ga4", "/ig", "/status", "/admin-visits"].flatMap((p): [string, string][] => [["GET", p], ["HEAD", p]]),
    ["GET", "/geo/"],
    ["POST", "/admin-visits"],
  ];
  const request = (path: string, method: string, headers: Record<string, string> = {}, e?: Env) =>
    call(path, { method, headers: { "content-type": "application/json", ...headers }, body: method === "POST" ? '{"name":"owner"}' : undefined }, e);

  it.each(GUARDED)("%s %s — 열쇠 없음 · 틀림 · 설정 안 됨 401 · 맞으면 통과", async (method, path) => {
    for (const url of [path, `/v1${path}`]) {
      expect((await request(url, method)).status, `${url} 열쇠 없음`).toBe(401);
      expect((await request(url, method, { "x-admin-key": "nope" })).status, `${url} 틀린 열쇠`).toBe(401);
      expect((await request(url, method, admin, env({ ADMIN_API_KEY: undefined }))).status, `${url} 값 없음`).toBe(401);
      const ok = (await request(url, method, admin)).status;
      expect(ok, `${url} 맞는 열쇠`).not.toBe(401);
      if (!path.endsWith("/")) expect(ok, `${url} 맞는 열쇠`).toBeLessThan(300);
    }
  });

  it("접두를 겹치거나 모양을 바꿔도 열쇠 없이 열리지 않음", async () => {
    for (const url of ["/v1/v1/geo", "/v1//geo", "//v1/geo", "/v1/%67eo", "/V1/geo"]) {
      expect((await call(url)).status, url).toBeGreaterThanOrEqual(400);
    }
  });

  it("공개 경로는 /v1 에서도 열쇠 없이", async () => {
    for (const p of ["/v1/fx/latest", "/v1/signal", "/v1/tasks", "/v1/airfare/calendar", "/v1/openapi.json"]) {
      expect((await call(p)).status, p).toBe(200);
    }
  });
});

describe("x-api-version 헤더", () => {
  it("시작 번호는 1.0.0 이상 · @hav/api 는 Changesets 대상", () => {
    expect(pkg.version).toMatch(/^[1-9]\d*\.\d+\.\d+$/);
    const config = JSON.parse(read("../../../.changeset/config.json")) as { ignore: string[] };
    expect(config.ignore).not.toContain("@hav/api");
  });

  it.each([
    ["/v1/health", {}],
    ["/health", {}],
    ["/v1/fx/latest", {}],
    ["/fx/latest", {}],
    ["/v1/fx/US/history", {}],
    ["/v1/geo", {}],
    ["/v1/no-such-path", {}],
    ["/v1/openapi.json", {}],
  ])("%s", async (path) => {
    expect((await call(path)).version).toBe(pkg.version);
  });

  it("처리하지 못한 예외(500)에도", async () => {
    const broken = env({ DB: { prepare: () => { throw new Error("down"); } } });
    const res = await call("/v1/tasks", {}, broken);
    expect(res.status).toBe(500);
    expect(res.version).toBe(pkg.version);
  });
});

type Node = Record<string, unknown>;
type Doc = { openapi: string; info: { title: string; version: string }; paths: Record<string, Record<string, { parameters?: Node[]; responses: Record<string, { content?: Record<string, { schema: Node }> }> }>>; components?: Record<string, Record<string, Node>> };

/** $ref · nullable 표기 차이를 걷어낸 모양(속성 이름 · 필수 · 종류 · enum) */
const shape = (node: Node | undefined, doc: Node): unknown => {
  if (!node) return "missing";
  if (typeof node.$ref === "string") return shape(node.$ref.replace(/^#\//, "").split("/").reduce<Node>((o, k) => o[k] as Node, doc), doc);
  if (Array.isArray(node.allOf)) {
    const parts = (node.allOf as Node[]).map((p) => shape(p, doc) as Node);
    return parts.reduce((a, b) => ({ ...a, ...b, props: { ...(a.props as Node), ...(b.props as Node) }, required: [...((a.required as string[]) ?? []), ...((b.required as string[]) ?? [])].sort() }));
  }
  const union = (node.anyOf ?? node.oneOf) as Node[] | undefined;
  let nullable = node.nullable === true;
  if (union) {
    const rest = union.filter((u) => u.type !== "null");
    nullable ||= rest.length < union.length;
    const shapes = rest.map((u) => shape(u, doc));
    const one = shapes.length === 1 ? (shapes[0] as Node) : { union: shapes };
    return nullable ? { ...one, nullable } : one;
  }
  let type = node.type;
  if (Array.isArray(type)) {
    nullable ||= type.includes("null");
    type = type.filter((t) => t !== "null")[0];
  }
  const out: Node = {};
  const values = (node.enum ?? (node.const !== undefined ? [node.const] : undefined)) as unknown[] | undefined;
  if (values) {
    nullable ||= values.includes(null);
    out.enum = values.filter((v) => v !== null).map(String).sort();
  } else if (type) out.type = type;
  if (node.properties) {
    out.props = Object.fromEntries(Object.entries(node.properties as Record<string, Node>).map(([k, v]) => [k, shape(v, doc)]));
    out.required = [...((node.required as string[]) ?? [])].sort();
  }
  if (node.items) out.items = shape(node.items as Node, doc);
  if (node.additionalProperties && typeof node.additionalProperties === "object") out.values = shape(node.additionalProperties as Node, doc);
  if (nullable) out.nullable = true;
  return out;
};
const expected = (schema: z.ZodType) => {
  const json = z.toJSONSchema(schema, { io: "output", unrepresentable: "any" }) as Node;
  return shape(json, json);
};

/** [방법, 주소, 성공 상태, 계약, 요청 값 이름] — 계약이 없는 응답(health · ensure-today · 본문 없음)은 주소만 확인 */
const OPERATIONS: [string, string, string, z.ZodType | null, string[]][] = [
  ["get", "/health", "200", null, []],
  ["get", "/fx/latest", "200", FxLatest, []],
  ["get", "/fx/changes", "200", FxChanges, ["days"]],
  ["get", "/fx/{currency}/history", "200", z.union([FxHistory, FxHistoryBuckets]), ["currency", "days", "res"]], // 작업 0591: res 로 묶은 모양이 더해짐
  ["post", "/fx/ensure-today", "200", null, []],
  ["post", "/fx/collect", "200", CollectResult, ["date"]],
  ["post", "/fx/backfill", "200", null, []], // 작업 0526 — 계약 없는 응답(출처별 줄 수) · 주소만 확인
  ["get", "/signal", "200", SignalList, []],
  ["get", "/signal/{currency}", "200", CurrencySignal, ["currency"]],
  ["get", "/prices/levels", "200", PriceLevels, ["base"]],
  ["post", "/prices/collect", "200", PriceCollectResult, []],
  ["get", "/indicators/{series}", "200", IndicatorSeries, ["series", "limit"]],
  ["get", "/airfare/calendar", "200", AirfareCalendar, []],
  ["get", "/activity", "200", ActivityList, ["limit", "after"]],
  ["post", "/activity", "201", ActivityEvent, []],
  ["get", "/tasks", "200", TasksSummary, []],
  ["get", "/geo", "200", GeoReport, []],
  ["get", "/ig", "200", IgReport, []],
  ["get", "/ga4", "200", Ga4Report, []],
  ["get", "/status", "200", SiteStatus, []],
  ["get", "/admin-visits", "200", AdminVisits, []],
  ["post", "/admin-visits", "204", null, []],
];

describe("/v1/openapi.json", () => {
  let doc: Doc;
  /** 주소 열쇠는 '/v1' 이 붙어 있어도 · servers 에 두어도 같게 */
  const bare = (p: string) => p.replace(/^\/v1(?=\/)/, "").replace(/(.)\/$/, "$1");
  const operation = (method: string, path: string) => Object.entries(doc.paths).find(([p, ops]) => bare(p) === path && ops[method])?.[1][method];
  const load = async () => {
    const res = await call("/v1/openapi.json");
    expect(res.status).toBe(200);
    doc = JSON.parse(res.text) as Doc;
  };

  it("제목 · 버전은 apps/api/package.json 과 같음", async () => {
    await load();
    expect(doc.openapi).toMatch(/^3\./);
    expect(doc.info).toMatchObject({ title: "Flapfx API", version: pkg.version });
  });

  it("모든 주소 · 방법이 들어 있고 그 밖의 것은 없음", async () => {
    await load();
    const got = Object.entries(doc.paths).flatMap(([p, ops]) => Object.keys(ops).map((m) => `${m} ${bare(p)}`)).filter((x) => x !== "get /openapi.json");
    expect([...new Set(got)].sort()).toEqual(OPERATIONS.map(([m, p]) => `${m} ${p}`).sort());
  });

  it.each(OPERATIONS.filter((o) => o[3]))("%s %s %s 응답 = 계약 스키마", async (method, path, status, schema) => {
    await load();
    const body = operation(method, path)?.responses[status]?.content?.["application/json"]?.schema;
    expect(shape(body, doc as unknown as Node)).toEqual(expected(schema!));
  });

  it.each(OPERATIONS.filter((o) => o[4].length > 0))("%s %s 요청 값 이름", async (method, path, _status, _schema, names) => {
    await load();
    const params = (operation(method, path)?.parameters ?? []).map((p) => p.name);
    expect(params).toEqual(expect.arrayContaining(names));
  });
});
