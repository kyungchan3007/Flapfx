// 작업 0632 — Cloudflare 계정의 하루 사용량과 부하 예산을 읽음 (읽기만 · npm run cf:usage)
//   환경 변수 CF_ANALYTICS_TOKEN(Account Analytics 읽기) · CLOUDFLARE_ACCOUNT_ID · 맨 위 .env.staging 이 있으면 읽음
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildReport, formatReport, missingEnv, usageDates, usageQuery } from "./cf-usage-report.ts";
import { parseJsonc } from "./staging-plan.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
if (existsSync(join(ROOT, ".env.staging"))) process.loadEnvFile(join(ROOT, ".env.staging"));

const missing = missingEnv(process.env);
if (missing.length) {
  console.error(`환경 변수가 없음: ${missing.join(", ")}`);
  process.exit(1);
}
const token = process.env.CF_ANALYTICS_TOKEN!;
const accountTag = process.env.CLOUDFLARE_ACCOUNT_ID!;

const config = (path: string) => parseJsonc(readFileSync(join(ROOT, path), "utf8"));
const prod = ["apps/api/wrangler.jsonc", "apps/web/wrangler.jsonc", "apps/admin/wrangler.jsonc"].map(config);
const staging = ["apps/api/wrangler.staging.jsonc", "apps/web/wrangler.staging.jsonc"].map(config);
const names = (configs: typeof prod) => configs.map((c) => c.name!);
const ids = (configs: typeof prod) => [...new Set(configs.flatMap((c) => (c.d1_databases ?? []).map((d) => d.database_id!)))];

const now = new Date();
const dates = usageDates(now);
const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
  method: "POST",
  headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
  body: JSON.stringify({ query: usageQuery(), variables: { accountTag, start: dates[0], end: dates.at(-1) } }),
})
  .then(async (res) => (res.ok ? await res.json() : { errors: [{ message: `HTTP ${res.status}` }] }))
  .catch((error: Error) => ({ errors: [{ message: error.message }] }));

const report = buildReport(response, { dates, workers: { prod: names(prod), staging: names(staging) }, databases: { prod: ids(prod), staging: ids(staging) } });
console.log(formatReport(report, { secrets: [token, accountTag], now }));
if (!report.ok) process.exit(1);
