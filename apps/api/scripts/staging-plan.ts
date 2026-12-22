// 작업 0632 — 스테이징 판정 · 명령 목록 (순수 함수 · 파일 읽기 · 네트워크 · 실행은 staging.ts)

type D1 = { binding?: string; database_name?: string; database_id?: string };
type Route = string | { pattern?: string };
export type WranglerConfig = {
  name?: string;
  d1_databases?: D1[];
  services?: { binding?: string; service?: string }[];
  routes?: Route[];
  route?: Route;
  triggers?: { crons?: string[] };
  vars?: Record<string, unknown>;
};
export type Configs = { stagingApi: WranglerConfig; stagingWeb: WranglerConfig; prodApi: WranglerConfig; prodWeb: WranglerConfig; prodAdmin: WranglerConfig };
export type Problem = { code: "prod-d1" | "prod-worker-name" | "prod-domain" | "cron" | "d1-id" | "d1-mismatch" | "forbidden-key"; message: string };
export type App = "api" | "web";
export type Call = { cwd: "apps/api" | "apps/web"; args: string[]; input?: string };
export type Job = "migrate" | "seed" | "api" | "web" | "secrets" | "clear-cache";
type EnvVars = Record<string, string | undefined>;

export const STAGING_API_URL = "https://tripfx-api-staging.developfff.workers.dev";
export const STAGING_DB = "hav-db-staging";
export const STAGING_CONFIG = "wrangler.staging.jsonc";
export const STAGING_SECRETS = [
  { env: "STAGING_ADMIN_TOKEN", secret: "ADMIN_TOKEN" },
  { env: "STAGING_TELEGRAM_BOT_TOKEN", secret: "TELEGRAM_BOT_TOKEN" },
  { env: "STAGING_TELEGRAM_CHAT_ID", secret: "TELEGRAM_CHAT_ID" },
] as const;
// 시험 자료 한 번에 쓰는 D1 줄 (실제 약 48,300~48,500) · seed 안내와 cf:usage 의 '아직 집계 안 됨' 주의가 같이 씀
export const SEED_WRITES = 48_000;
export const SEED_TABLES: readonly string[] = ["fx_rates", "price_levels", "imf_price_levels", "airfare_calendar", "indicator_points"];

// 유료 한도를 쓰거나 운영 사이트를 다시 빌드하게 되는 값
const FORBIDDEN_KEYS = ["SERPAPI_KEY", "PAGES_DEPLOY_HOOK"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TARGET_ARG = /^(-c|-e|--(config|env|name)(=|$))/;

/** wrangler 설정(jsonc) — 줄 전체 주석과 끝 쉼표만 지움 */
export function parseJsonc(text: string): WranglerConfig {
  return JSON.parse(text.replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1")) as WranglerConfig;
}

const hosts = (c: WranglerConfig) =>
  [...(c.routes ?? []), ...(c.route ? [c.route] : [])].map((r) => (typeof r === "string" ? r : (r.pattern ?? "")).split("/")[0]!.replace(/^\*\.?/, ""));
const databases = (c: WranglerConfig) => c.d1_databases ?? [];

export function checkStaging({ stagingApi, stagingWeb, prodApi, prodWeb, prodAdmin }: Configs): Problem[] {
  const prod = [prodApi, prodWeb, prodAdmin];
  const prodIds = new Set(prod.flatMap((c) => databases(c).map((d) => d.database_id)));
  const prodDbNames = new Set(prod.flatMap((c) => databases(c).map((d) => d.database_name)));
  const prodNames = new Set(prod.map((c) => c.name));
  const prodHosts = new Set(prod.flatMap(hosts));
  const problems: Problem[] = [];
  const add = (code: Problem["code"], message: string) => problems.push({ code, message });

  for (const [label, config] of [["API", stagingApi], ["웹", stagingWeb]] as const) {
    if (prodNames.has(config.name)) add("prod-worker-name", `${label} 설정의 Worker 이름이 운영 것임: ${config.name}`);
    for (const { service } of config.services ?? []) if (prodNames.has(service)) add("prod-worker-name", `${label} 설정이 운영 Worker 에 연결됨: ${service}`);
    for (const host of hosts(config)) if (prodHosts.has(host)) add("prod-domain", `${label} 설정에 운영 도메인이 있음: ${host}`);
    for (const key of FORBIDDEN_KEYS) if (config.vars && key in config.vars) add("forbidden-key", `${label} 설정에 스테이징에 넣으면 안 되는 값이 있음: ${key}`);
    if (databases(config).length === 0) add("d1-id", `${label} 설정에 D1 이 없음`);
    for (const db of databases(config)) {
      if (prodIds.has(db.database_id) || prodDbNames.has(db.database_name)) add("prod-d1", `${label} 설정이 운영 D1 을 가리킴: ${db.database_name}`);
      if (!UUID.test(db.database_id ?? "")) add("d1-id", `${label} 설정의 D1 id 가 UUID 가 아님 (hav-db-staging 을 만든 뒤 id 를 적어야 함)`);
    }
  }
  // API 는 빈 배열이어야 함 — 생략하면 이미 걸린 예약이 남음
  if (stagingApi.triggers?.crons?.length !== 0) add("cron", "API 설정의 triggers.crons 가 빈 배열이 아님");
  if (stagingWeb.triggers?.crons?.length) add("cron", "웹 설정에 예약 실행이 있음");
  if (databases(stagingApi)[0]?.database_id !== databases(stagingWeb)[0]?.database_id) add("d1-mismatch", "웹과 API 의 D1 id 가 다름");
  return problems;
}

export function wranglerCall(app: App, args: string[]): Call {
  const bad = args.find((a) => TARGET_ARG.test(a));
  if (bad) throw new Error(`설정 · 대상을 바꾸는 인자는 쓸 수 없음: ${bad}`);
  return { cwd: `apps/${app}`, args: [...args, "--config", STAGING_CONFIG] };
}

export function missingSecrets(env: EnvVars): string[] {
  return STAGING_SECRETS.filter((s) => !env[s.env]).map((s) => s.env);
}

export function jobCalls(job: Job, opts: { sqlFile?: string; env?: EnvVars } = {}): Call[] {
  switch (job) {
    case "migrate":
      return [wranglerCall("api", ["d1", "migrations", "apply", STAGING_DB, "--remote"])];
    case "seed":
      if (!opts.sqlFile) throw new Error("시험 자료 SQL 파일이 없음");
      return [wranglerCall("api", ["d1", "execute", STAGING_DB, "--remote", "--yes", "--file", opts.sqlFile])];
    case "clear-cache":
      return [wranglerCall("api", ["d1", "execute", STAGING_DB, "--remote", "--yes", "--command", "delete from api_cache"])];
    case "api":
    case "web":
      return [wranglerCall(job, ["deploy"])];
    case "secrets":
      return STAGING_SECRETS.flatMap(({ env, secret }) => {
        const input = opts.env?.[env];
        return input ? [{ ...wranglerCall("api", ["secret", "put", secret]), input }] : [];
      });
  }
}

export function seedDecision(counts: Record<string, number>, reset: boolean): { ok: true; clear: string[] } | { ok: false; reason: string } {
  const unread = SEED_TABLES.filter((t) => !Number.isFinite(counts[t]));
  if (unread.length) return { ok: false, reason: `줄 수를 읽지 못한 표가 있음: ${unread.join(", ")}` };
  if (reset) return { ok: true, clear: [...SEED_TABLES, "api_cache"] };
  const filled = SEED_TABLES.filter((t) => counts[t]! > 0);
  if (filled.length) return { ok: false, reason: `이미 자료가 있음: ${filled.join(", ")} — 비우고 다시 넣으려면 seed --reset` };
  return { ok: true, clear: [] };
}

export function stagingHeaders(headers: string): string {
  return `${headers.replace(/\n*$/, "\n")}\n# 스테이징은 검색엔진 제외 (Worker 를 거치지 않는 파일)\n/*\n  X-Robots-Tag: noindex, nofollow\n`;
}
