// 작업 0632 (#917) — 스테이징 Worker 진입점 (테스트 먼저 · 구현은 staging.ts)
// 정하는 모양: export default { fetch(request, env: Env, ctx: ExecutionContextLike): Promise<Response> } — Env · ctx 는 index.ts 와 같음
//   운영 진입점(./index)을 그대로 부르고 모든 응답에 X-Robots-Tag: noindex, nofollow · /robots.txt 는 직접 전부 막음
//   Worker 를 거치지 않는 파일의 머리글(_headers)은 apps/api/scripts/staging-plan.test.ts
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import type { Env } from "./index";
import { WORKER_FIRST_ROUTES } from "./routes";
import worker from "./staging";

const HOST = "https://staging.flapfx.com";
const NOINDEX = "noindex, nofollow";

function setup(asset: () => Response = () => new Response("<html>page</html>", { status: 200, headers: { "content-type": "text/html", "cache-control": "max-age=0" } })) {
  const assets = vi.fn(async (_r: Request) => asset());
  const api = vi.fn(async (_r: Request) => Response.json({ ok: true }));
  const env: Env = { ASSETS: { fetch: assets }, API: { fetch: api } };
  const ctx = { waitUntil: (p: Promise<unknown>) => void p };
  const get = (path: string, init?: RequestInit) => worker.fetch(new Request(`${HOST}${path}`, init), env, ctx);
  return { assets, api, get };
}

describe("스테이징 Worker — 검색 제외", () => {
  it("페이지: 상태 · 본문 · 머리글은 그대로 두고 noindex 를 붙임", async () => {
    const s = setup();
    const res = await s.get("/currencies/USD");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("<html>page</html>");
    expect(res.headers.get("content-type")).toBe("text/html");
    expect(res.headers.get("cache-control")).toBe("max-age=0");
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });

  it("없는 주소의 404 도 그대로 + noindex", async () => {
    const s = setup(() => new Response("없음", { status: 404 }));
    const res = await s.get("/nope");
    expect(res.status).toBe(404);
    expect(await res.text()).toBe("없음");
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });

  it("304 처럼 본문이 없는 응답도 깨지지 않음", async () => {
    const s = setup(() => new Response(null, { status: 304 }));
    const res = await s.get("/");
    expect(res.status).toBe(304);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });

  it("/bff/* 는 스테이징 API 바인딩으로 넘기고 noindex", async () => {
    const s = setup();
    const res = await s.get("/bff/fx/latest");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(s.api).toHaveBeenCalledTimes(1);
    expect(s.assets).not.toHaveBeenCalled();
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });

  it("프록시가 거절한 응답(405)에도 noindex", async () => {
    const res = await setup().get("/bff/activity", { method: "POST" });
    expect(res.status).toBe(405);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });

  it("301 넘기기: 주소는 스테이징 그대로 + noindex", async () => {
    const res = await setup().get("/prices?currency=EUR");
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(`${HOST}/prices/currency/EUR`);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });

  it("/log 를 운영 어드민으로 넘기지 않음", async () => {
    const s = setup();
    const res = await s.get("/log");
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
    expect(s.assets).toHaveBeenCalledTimes(1);
  });

  it("/robots.txt 는 전부 막음 (자산의 운영 robots.txt 를 쓰지 않음)", async () => {
    const s = setup(() => new Response("User-agent: *\nAllow: /\nSitemap: https://flapfx.com/sitemap.xml"));
    const res = await s.get("/robots.txt");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect((await res.text()).trim()).toBe("User-agent: *\nDisallow: /");
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
    expect(s.assets).not.toHaveBeenCalled();
  });
});

// 같은 판정이 apps/api/scripts/staging-plan.test.ts 에도 있음 — 웹만 바꾼 PR 에서도 돌게 여기에도 둠
describe("스테이징 웹 설정", () => {
  const read = (rel: string) => {
    const text = readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
    return JSON.parse(text.replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1"));
  };
  const staging = () => read("../wrangler.staging.jsonc");
  const prods = () => [read("../wrangler.jsonc"), read("../../api/wrangler.jsonc"), read("../../admin/wrangler.jsonc")];

  it("run_worker_first 가 routes.ts 와 같음", () => {
    expect(staging().assets.run_worker_first).toEqual([...WORKER_FIRST_ROUTES]);
  });

  it("운영 DB id · 이름이 없음", () => {
    const text = JSON.stringify(staging());
    const dbs = prods().flatMap((c) => c.d1_databases ?? []);
    expect(dbs.length).toBeGreaterThan(0);
    for (const db of dbs) {
      expect(text).not.toContain(db.database_id);
      expect(staging().d1_databases.map((d: { database_name: string }) => d.database_name)).not.toContain(db.database_name);
    }
  });

  it("운영 Worker 이름이 없음 (자기 이름 · 서비스 연결)", () => {
    const cfg = staging();
    const used = [cfg.name, ...cfg.services.map((s: { service: string }) => s.service)];
    for (const prod of prods()) expect(used).not.toContain(prod.name);
    expect(cfg.services).toEqual([{ binding: "API", service: "tripfx-api-staging" }]);
  });

  it("주소는 staging.flapfx.com 하나 · 운영 도메인 · workers.dev · 미리보기 주소 · 예약 없음", () => {
    const cfg = staging();
    expect(cfg.routes).toEqual([{ pattern: "staging.flapfx.com", custom_domain: true }]);
    expect(cfg.route).toBeUndefined();
    expect(cfg.workers_dev).toBe(false);
    expect(cfg.preview_urls).toBe(false);
    expect(cfg.triggers?.crons ?? []).toEqual([]);
    expect(cfg.env).toBeUndefined();
  });
});
