// 작업 0476 (#611) — 빌드 자료 점검 · e2e 고정 자료 서버도 /v1
//   진짜 스크립트를 가짜 API 에 붙여 따로 띄움 (운영 API 를 부르지 않음 · 저장소 .next 를 건드리지 않음)
import { type ChildProcess, spawn } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url).href);
const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((c) => c()));

const LATEST = { date: "2026-12-04", rates: [{ currency: "USD" }] };

/** 받은 경로를 적는 가짜 API */
async function stub() {
  const seen: string[] = [];
  const server: Server = createServer((req, res) => {
    seen.push(req.url ?? "");
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(LATEST));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  cleanups.push(() => server.close());
  return { seen, url: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
}

describe("빌드 자료 점검 (check-build-data.mjs)", () => {
  it("/v1 로 받은 빌드 기록을 읽고 /v1 기준일과 비교해 운영 빌드가 통과", async () => {
    const api = await stub();
    mkdirSync(here("../../../.tmp/"), { recursive: true });
    const dir = mkdtempSync(join(here("../../../.tmp/"), "build-data-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    const cache = join(dir, ".next", "cache", "fetch-cache");
    mkdirSync(cache, { recursive: true });
    mkdirSync(join(dir, "scripts"));
    for (const f of ["check-build-data.mjs", "check-build-data-lib.mjs"]) copyFileSync(here(`./${f}`), join(dir, "scripts", f));
    const entries = { "/v1/fx/latest": LATEST, "/v1/signal": { signals: [{}] }, "/v1/indicators/kosis-cpi:air-fare?limit=13": { points: [{}] } };
    Object.entries(entries).forEach(([path, body], i) =>
      writeFileSync(join(cache, `e${i}`), JSON.stringify({ kind: "FETCH", data: { url: `${api.url}${path}`, body: Buffer.from(JSON.stringify(body)).toString("base64") } })),
    );
    const child = spawn(process.execPath, [join(dir, "scripts", "check-build-data.mjs")], { env: { ...process.env, WORKERS_CI: "1", WORKERS_CI_BRANCH: "main", TRIPFX_API_URL: api.url } });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const code = await new Promise<number | null>((ok) => child.on("close", ok));
    expect(out).toContain("[빌드 자료 검사] 통과");
    expect(code).toBe(0);
    expect(api.seen).toEqual(["/v1/fx/latest"]);
  }, 20_000);
});

describe("e2e 고정 자료 서버 (fixture-api.mjs)", () => {
  async function fixture(env: Record<string, string> = {}) {
    const upstream = await stub();
    const probe = createServer();
    await new Promise<void>((ok) => probe.listen(0, "127.0.0.1", ok));
    const port = (probe.address() as AddressInfo).port;
    await new Promise((ok) => probe.close(ok));
    const child: ChildProcess = spawn(process.execPath, [here("../e2e/fixture-api.mjs")], { env: { ...process.env, FIXTURE_API_PORT: String(port), FIXTURE_UPSTREAM: upstream.url, ...env } });
    cleanups.push(() => void child.kill());
    await new Promise<void>((ok, fail) => {
      child.stdout!.once("data", () => ok());
      child.once("exit", () => fail(new Error("고정 자료 서버가 뜨지 않음")));
    });
    return { upstream, get: (p: string) => fetch(`http://127.0.0.1:${port}${p}`) };
  }

  it("/v1/airfare/calendar 는 고정 자료 · 나머지 /v1 경로는 운영 API 에 /v1 그대로 전달", async () => {
    const s = await fixture();
    expect(await (await s.get("/v1/airfare/calendar")).json()).toHaveProperty("cities");
    expect(s.upstream.seen).toEqual([]);
    await s.get("/v1/fx/latest");
    expect(s.upstream.seen).toEqual(["/v1/fx/latest"]);
  }, 20_000);

  it("자료 실패 흉내가 /v1 경로에도 걸림 (FIXTURE_NO_FX · FIXTURE_FAIL)", async () => {
    const noFx = await fixture({ FIXTURE_NO_FX: "1" });
    for (const p of ["/v1/fx/latest", "/v1/signal"]) expect((await noFx.get(p)).status, p).toBe(503);
    const fail = await fixture({ FIXTURE_FAIL: "fx,history,prices,travel,customs" });
    for (const p of ["/v1/fx/latest", "/v1/fx/USD/history?days=30", "/v1/prices/levels?base=KOR", "/v1/indicators/kosis-cpi:air-fare?limit=13", "/v1/indicators/kcs-import:USD?limit=26"]) {
      expect((await fail.get(p)).status, p).toBe(503);
    }
    expect(fail.upstream.seen).toEqual([]);
  }, 20_000);
});
