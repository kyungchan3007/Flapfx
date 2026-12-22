// 작업 0632 (#917) — 스테이징 판정 · 명령 목록 단위 테스트 (테스트 먼저 · 구현은 staging-plan.ts)
// 정하는 모양 (순수 함수 · 파일 읽기 · 네트워크 · 프로세스 실행 없음 — 그건 staging.ts)
//   export type Configs = { stagingApi; stagingWeb; prodApi; prodWeb; prodAdmin }   // wrangler 설정을 JSON 으로 읽은 객체
//   export type Problem = { code: "prod-d1" | "prod-worker-name" | "prod-domain" | "cron" | "d1-id" | "d1-mismatch" | "forbidden-key"; message: string }  // message 는 한국어
//   export function checkStaging(configs: Configs): Problem[]                  // 빈 배열 = 통과 · 운영 값은 prod* 에서 읽어 비교
//   export const STAGING_API_URL = "https://tripfx-api-staging.developfff.workers.dev"
//   export type App = "api" | "web";  export type Call = { cwd: "apps/api" | "apps/web"; args: string[]; input?: string }   // args 는 wrangler 뒤에 붙는 인자
//   export function wranglerCall(app: App, args: string[]): Call               // --config wrangler.staging.jsonc 를 붙임 · 설정 · 환경을 바꾸는 인자가 오면 throw
//   export type Job = "migrate" | "seed" | "api" | "web" | "secrets"
//   export function jobCalls(job: Job, opts?: { sqlFile?: string; env?: Record<string, string | undefined> }): Call[]
//   export const STAGING_SECRETS: readonly { env: string; secret: string }[]
//   export function missingSecrets(env: Record<string, string | undefined>): string[]     // 값이 없는 환경 변수 이름
//   export const SEED_TABLES: readonly string[]                                // 시험 자료 표 5개
//   export function seedDecision(counts: Record<string, number>, reset: boolean): { ok: true; clear: string[] } | { ok: false; reason: string }
//   export function stagingHeaders(headers: string): string                    // _headers 끝에 검색 막음 규칙을 덧붙임
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  type Configs,
  type Job,
  SEED_TABLES,
  STAGING_API_URL,
  STAGING_SECRETS,
  checkStaging,
  jobCalls,
  missingSecrets,
  seedDecision,
  stagingHeaders,
  wranglerCall,
} from "./staging-plan";

// new URL() 은 workers 타입과 node URL 타입이 부딪혀 경로 문자열로 이음
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
// jsonc → json: 줄 전체 주석과 끝 쉼표만 지움 (routes.test.ts 와 같음)
const jsonc = (rel: string) => JSON.parse(read(rel).replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1"));

const load = () => ({
  stagingApi: jsonc("apps/api/wrangler.staging.jsonc"),
  stagingWeb: jsonc("apps/web/wrangler.staging.jsonc"),
  prodApi: jsonc("apps/api/wrangler.jsonc"),
  prodWeb: jsonc("apps/web/wrangler.jsonc"),
  prodAdmin: jsonc("apps/admin/wrangler.jsonc"),
});

const PROD_D1 = "eccde06e-211e-4eb0-95e5-c0c30f8ad278";
const FAKE_D1 = "11111111-2222-4333-8444-555555555555";
const PLACEHOLDER = "STAGING_D1_ID_TODO";

/** 실제 설정에 가짜 스테이징 D1 id 를 넣은 것 — 이 상태는 통과해야 함 */
function ready() {
  const c = load();
  c.stagingApi.d1_databases[0].database_id = FAKE_D1;
  c.stagingWeb.d1_databases[0].database_id = FAKE_D1;
  return c;
}
const codes = (c: Configs) => checkStaging(c).map((p) => p.code);

describe("스테이징 설정 검사 — 실제 파일", () => {
  it("지금 설정 파일은 D1 id 자리 표시 말고는 문제 없음", () => {
    const c = load();
    const id = c.stagingApi.d1_databases[0].database_id;
    const problems = checkStaging(c);
    expect(problems.filter((p) => p.code !== "d1-id")).toEqual([]);
    if (id === PLACEHOLDER) expect(problems.length).toBeGreaterThan(0);
    else expect(problems).toEqual([]);
  });

  it("D1 id 가 UUID 면 통과", () => {
    expect(checkStaging(ready())).toEqual([]);
  });

  it.each([PLACEHOLDER, "", "local-only", undefined])("D1 id 가 %s 면 멈춤", (id) => {
    const c = ready();
    c.stagingApi.d1_databases[0].database_id = id;
    c.stagingWeb.d1_databases[0].database_id = id;
    expect(codes(c)).toContain("d1-id");
  });

  it("웹과 API 의 D1 id 가 다르면 멈춤", () => {
    const c = ready();
    c.stagingWeb.d1_databases[0].database_id = "99999999-2222-4333-8444-555555555555";
    expect(codes(c)).toContain("d1-mismatch");
  });

  it("문제 설명은 한국어", () => {
    const c = ready();
    c.stagingApi.name = "tripfx-api";
    for (const p of checkStaging(c)) expect(p.message).toMatch(/[가-힣]/);
    expect(checkStaging(c).length).toBeGreaterThan(0);
  });
});

describe("스테이징 설정 검사 — 운영 값을 하나씩 넣으면 멈춤", () => {
  const cases: [string, string, (c: ReturnType<typeof ready>) => void][] = [
    ["API 에 운영 D1 id", "prod-d1", (c) => void (c.stagingApi.d1_databases[0].database_id = PROD_D1)],
    ["웹에 운영 D1 id", "prod-d1", (c) => void (c.stagingWeb.d1_databases[0].database_id = PROD_D1)],
    ["API 에 운영 DB 이름", "prod-d1", (c) => void (c.stagingApi.d1_databases[0].database_name = "hav-db")],
    ["웹에 운영 DB 를 하나 더", "prod-d1", (c) => void c.stagingWeb.d1_databases.push({ binding: "DB2", database_name: "hav-db", database_id: PROD_D1 })],
    ["API 이름이 운영 API", "prod-worker-name", (c) => void (c.stagingApi.name = "tripfx-api")],
    ["웹 이름이 운영 웹", "prod-worker-name", (c) => void (c.stagingWeb.name = "agents-auto-web")],
    ["웹 이름이 어드민", "prod-worker-name", (c) => void (c.stagingWeb.name = "flapfx-admin")],
    ["서비스 연결이 운영 API", "prod-worker-name", (c) => void (c.stagingWeb.services = [{ binding: "API", service: "tripfx-api" }])],
    ["flapfx.com", "prod-domain", (c) => void c.stagingWeb.routes.push({ pattern: "flapfx.com", custom_domain: true })],
    ["www.flapfx.com", "prod-domain", (c) => void c.stagingWeb.routes.push({ pattern: "www.flapfx.com", custom_domain: true })],
    ["admin.flapfx.com", "prod-domain", (c) => void c.stagingWeb.routes.push({ pattern: "admin.flapfx.com", custom_domain: true })],
    ["경로 모양의 운영 도메인", "prod-domain", (c) => void (c.stagingWeb.routes = ["flapfx.com/*"])],
    ["단수 route 의 운영 도메인", "prod-domain", (c) => void (c.stagingWeb.route = "*.flapfx.com/*")],
    ["API 에 운영 도메인", "prod-domain", (c) => void (c.stagingApi.routes = [{ pattern: "flapfx.com", custom_domain: true }])],
    ["API 예약 1개", "cron", (c) => void (c.stagingApi.triggers = { crons: ["0 3 * * MON-FRI"] })],
    ["API 예약 생략 (이미 걸린 예약이 남음)", "cron", (c) => void delete c.stagingApi.triggers],
    ["웹 예약", "cron", (c) => void (c.stagingWeb.triggers = { crons: ["0 4 1 * *"] })],
    ["vars 에 SerpApi 키", "forbidden-key", (c) => void (c.stagingApi.vars = { SERPAPI_KEY: "x" })],
    ["vars 에 다시 빌드 훅", "forbidden-key", (c) => void (c.stagingApi.vars = { PAGES_DEPLOY_HOOK: "x" })],
  ];

  it.each(cases)("%s → %s", (_name, code, break_) => {
    const c = ready();
    break_(c);
    expect(codes(c)).toContain(code);
  });

  it("운영 값은 운영 설정에서 읽어 비교 (손으로 옮겨 적지 않음)", () => {
    const c = ready();
    c.prodApi.d1_databases[0].database_id = FAKE_D1;
    expect(codes(c)).toContain("prod-d1");
    const d = ready();
    d.prodApi.name = d.stagingApi.name;
    expect(codes(d)).toContain("prod-worker-name");
  });
});

describe("스테이징 설정 값", () => {
  it("이름 · 진입점 · D1 · 서비스 · 주소 · 예약 0개", () => {
    const { stagingApi: api, stagingWeb: web } = load();
    expect(api).toMatchObject({ name: "tripfx-api-staging", main: "src/index.ts", workers_dev: true, preview_urls: false, triggers: { crons: [] } });
    expect(api.d1_databases).toHaveLength(1);
    expect(api.d1_databases[0]).toMatchObject({ binding: "DB", database_name: "hav-db-staging" });
    expect(api.browser).toBeUndefined();
    expect(api.services).toBeUndefined();
    expect(api.routes).toBeUndefined();

    expect(web).toMatchObject({ name: "agents-auto-web-staging", main: "worker/staging.ts", workers_dev: false, preview_urls: false });
    expect(web.routes).toEqual([{ pattern: "staging.flapfx.com", custom_domain: true }]);
    expect(web.services).toEqual([{ binding: "API", service: "tripfx-api-staging" }]);
    expect(web.d1_databases).toHaveLength(1);
    expect(web.d1_databases[0]).toMatchObject({ binding: "DB", database_name: "hav-db-staging", database_id: api.d1_databases[0].database_id });
    expect(web.assets).toMatchObject({ directory: "../../.tmp/staging-web", binding: "ASSETS" });
    expect(web.triggers?.crons ?? []).toEqual([]);
  });

  it("공통 값이 운영과 같음", () => {
    const c = load();
    for (const [staging, prod] of [[c.stagingApi, c.prodApi], [c.stagingWeb, c.prodWeb]]) {
      for (const key of ["compatibility_date", "compatibility_flags", "version_metadata", "observability"]) expect(staging[key], key).toEqual(prod[key]);
    }
    expect(c.stagingApi.d1_databases[0].migrations_dir).toBe(c.prodApi.d1_databases[0].migrations_dir);
    for (const key of ["binding", "html_handling", "not_found_handling", "run_worker_first"]) expect(c.stagingWeb.assets[key], key).toEqual(c.prodWeb.assets[key]);
  });

  it("운영 설정의 이름 · D1 id · 도메인 · 예약 4개 · 서비스 연결은 지금 값 그대로", () => {
    const { prodApi, prodWeb, prodAdmin } = load();
    expect([prodApi.name, prodWeb.name, prodAdmin.name]).toEqual(["tripfx-api", "agents-auto-web", "flapfx-admin"]);
    expect(prodApi.d1_databases[0].database_id).toBe(PROD_D1);
    expect(prodWeb.d1_databases[0].database_id).toBe(PROD_D1);
    expect([...prodWeb.routes, ...prodAdmin.routes].map((r: { pattern: string }) => r.pattern)).toEqual(["flapfx.com", "www.flapfx.com", "admin.flapfx.com"]);
    expect(prodApi.triggers.crons).toEqual(["0 3 * * MON-FRI", "30 4 * * MON-FRI", "0 6 * * MON-FRI", "0 4 1 * *"]);
    expect(prodWeb.services).toEqual([{ binding: "API", service: "tripfx-api" }]);
    expect(prodAdmin.services).toEqual([{ binding: "API", service: "tripfx-api" }]);
  });

  it("스테이징 API 주소는 설정의 API 이름을 씀", () => {
    expect(STAGING_API_URL).toBe(`https://${load().stagingApi.name}.developfff.workers.dev`);
  });
});

describe("wrangler 명령", () => {
  const env = { STAGING_ADMIN_TOKEN: "admin-value", STAGING_TELEGRAM_BOT_TOKEN: "bot-value", STAGING_TELEGRAM_CHAT_ID: "chat-value", SERPAPI_KEY: "serp-value", PAGES_DEPLOY_HOOK: "hook-value" };
  const jobs: Job[] = ["migrate", "seed", "api", "web", "secrets"];
  const all = () => jobs.flatMap((job) => jobCalls(job, { sqlFile: "/repo/.tmp/seed.sql", env }));

  it("모든 명령에 스테이징 설정이 붙음 · 운영 DB · Worker 이름이 인자에 없음", () => {
    for (const job of jobs) expect(jobCalls(job, { sqlFile: "/repo/.tmp/seed.sql", env }).length, job).toBeGreaterThan(0);
    for (const call of all()) {
      const i = call.args.indexOf("--config");
      expect(call.args[i + 1], call.args.join(" ")).toBe("wrangler.staging.jsonc");
      expect(call.args.filter((a) => a === "--config")).toHaveLength(1);
      for (const bad of ["hav-db", "tripfx-api", "agents-auto-web", "flapfx-admin"]) expect(call.args).not.toContain(bad);
    }
  });

  it("D1 명령은 스테이징 DB 에 원격으로", () => {
    const migrate = jobCalls("migrate")[0]!;
    expect(migrate.cwd).toBe("apps/api");
    expect(migrate.args.slice(0, 4)).toEqual(["d1", "migrations", "apply", "hav-db-staging"]);
    expect(migrate.args).toContain("--remote");
    const seed = jobCalls("seed", { sqlFile: "/repo/.tmp/seed.sql" }).at(-1)!;
    expect(seed.args.slice(0, 3)).toEqual(["d1", "execute", "hav-db-staging"]);
    expect(seed.args).toContain("--remote");
    expect(seed.args[seed.args.indexOf("--file") + 1]).toBe("/repo/.tmp/seed.sql");
  });

  it("배포는 각 앱 폴더에서", () => {
    expect(jobCalls("api").map((c) => [c.cwd, c.args[0]])).toEqual([["apps/api", "deploy"]]);
    expect(jobCalls("web").map((c) => [c.cwd, c.args[0]])).toEqual([["apps/web", "deploy"]]);
  });

  it.each([["--config", "wrangler.jsonc"], ["-c", "wrangler.jsonc"], ["--config=wrangler.jsonc"], ["--env", "production"], ["-e", "production"], ["--name", "tripfx-api"]])(
    "설정 · 대상을 바꾸는 인자 %s 는 거절",
    (...extra) => {
      expect(() => wranglerCall("api", ["deploy", ...extra])).toThrow();
    },
  );

  it("비밀값은 정해진 셋만", () => {
    expect(STAGING_SECRETS).toEqual([
      { env: "STAGING_ADMIN_TOKEN", secret: "ADMIN_TOKEN" },
      { env: "STAGING_TELEGRAM_BOT_TOKEN", secret: "TELEGRAM_BOT_TOKEN" },
      { env: "STAGING_TELEGRAM_CHAT_ID", secret: "TELEGRAM_CHAT_ID" },
    ]);
  });

  it("비밀값은 API Worker 에 · 표준 입력으로만 (인자에 없음) · SerpApi 키와 빌드 훅은 넣지 않음", () => {
    const calls = jobCalls("secrets", { env });
    expect(calls.map((c) => [c.cwd, ...c.args.slice(0, 3)])).toEqual([
      ["apps/api", "secret", "put", "ADMIN_TOKEN"],
      ["apps/api", "secret", "put", "TELEGRAM_BOT_TOKEN"],
      ["apps/api", "secret", "put", "TELEGRAM_CHAT_ID"],
    ]);
    expect(calls.map((c) => c.input)).toEqual(["admin-value", "bot-value", "chat-value"]);
    expect(JSON.stringify(calls.map((c) => c.args))).not.toMatch(/-value/);
    expect(JSON.stringify(calls)).not.toMatch(/serp-value|hook-value|SERPAPI|DEPLOY_HOOK/);
  });

  it("값이 없는 비밀값은 건너뛰고 이름만 알림", () => {
    const some = { STAGING_ADMIN_TOKEN: "admin-value", STAGING_TELEGRAM_BOT_TOKEN: "" };
    expect(jobCalls("secrets", { env: some }).map((c) => c.args[2])).toEqual(["ADMIN_TOKEN"]);
    expect(missingSecrets(some)).toEqual(["STAGING_TELEGRAM_BOT_TOKEN", "STAGING_TELEGRAM_CHAT_ID"]);
  });
});

describe("시험 자료", () => {
  const zero = () => Object.fromEntries(SEED_TABLES.map((t) => [t, 0])) as Record<string, number>;

  it("표 목록이 seed.mjs 가 넣는 표와 같음", () => {
    const inserted = [...read("apps/api/load/seed.mjs").matchAll(/insert\(\s*"(\w+)"/g)].map((m) => m[1]!);
    expect([...SEED_TABLES].sort()).toEqual(inserted.sort());
  });

  it("비어 있으면 넣음 · 지우지 않음", () => {
    expect(seedDecision(zero(), false)).toEqual({ ok: true, clear: [] });
  });

  it("자료가 있는 표가 있으면 멈춤", () => {
    const result = seedDecision({ ...zero(), airfare_calendar: 1 }, false);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toMatch(/[가-힣]/);
  });

  it("--reset 이면 시험 자료 표 5개와 api_cache 를 비움", () => {
    const result = seedDecision({ ...zero(), fx_rates: 7000 }, true);
    expect(result.ok && [...result.clear].sort()).toEqual([...SEED_TABLES, "api_cache"].sort());
  });

  it("줄 수를 못 읽은 표가 있으면 0 으로 보지 않고 멈춤", () => {
    const counts = zero();
    delete counts.fx_rates;
    expect(seedDecision(counts, false).ok).toBe(false);
  });
});

describe("_headers · 워크플로", () => {
  it("운영 _headers 를 그대로 두고 끝에 검색 막음을 덧붙임", () => {
    const out = stagingHeaders("/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable");
    expect(out.startsWith("/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n")).toBe(true);
    expect(out).toMatch(/\n\/\*\n {2}X-Robots-Tag: noindex, nofollow\n?$/);
  });

  it("스테이징 워크플로는 손으로만 시작 · CLOUDFLARE_* 와 STAGING_* 비밀값만", () => {
    const yml = read(".github/workflows/deploy-staging.yml").replace(/^\s*#.*$/gm, "");
    expect(yml).toContain("workflow_dispatch");
    expect(yml).not.toMatch(/^\s*(push|pull_request|pull_request_target|schedule|workflow_run|workflow_call|repository_dispatch):/m);
    const names = [...yml.matchAll(/secrets\.(\w+)/g)].map((m) => m[1]!);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name).toMatch(/^(CLOUDFLARE_|STAGING_)/);
    expect(yml).not.toMatch(/secrets:\s*inherit|SERPAPI|DEPLOY_HOOK|wrangler\b(?!\.staging)/);
  });
});
