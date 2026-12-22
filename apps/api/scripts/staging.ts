// 작업 0632 — 스테이징 명령 (docs/staging.md) · 판정과 명령 목록은 staging-plan.ts
//   npm run staging -- check | migrate | seed [--reset] | api | web | secrets | clear-cache
//   모든 일은 먼저 설정 검사를 지남 · wrangler 는 --config wrangler.staging.jsonc 로만 부름
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  type Call,
  type Job,
  SEED_TABLES,
  SEED_WRITES,
  STAGING_API_URL,
  STAGING_DB,
  checkStaging,
  jobCalls,
  missingSecrets,
  parseJsonc,
  seedDecision,
  stagingHeaders,
  wranglerCall,
} from "./staging-plan.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const JOBS = ["check", "migrate", "seed", "api", "web", "secrets", "clear-cache"];
const at = (path: string) => join(ROOT, path);
const config = (path: string) => parseJsonc(readFileSync(at(path), "utf8"));

function stop(message: string): never {
  console.error(message);
  process.exit(1);
}

function run(command: string, args: string[], opts: { cwd?: string; input?: string; capture?: boolean; env?: NodeJS.ProcessEnv } = {}): string {
  const result = spawnSync(command, args, {
    cwd: at(opts.cwd ?? "."),
    env: opts.env ?? process.env,
    input: opts.input,
    encoding: "utf8",
    stdio: [opts.input === undefined ? "inherit" : "pipe", opts.capture ? "pipe" : "inherit", "inherit"],
  });
  if (result.status !== 0) stop(`명령 실패: ${command} ${args.join(" ")}`);
  return result.stdout ?? "";
}

const wrangler = (call: Call, capture = false) => run("npx", ["wrangler", ...call.args], { cwd: call.cwd, input: call.input, capture });

async function health() {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const ok = await fetch(`${STAGING_API_URL}/v1/health`).then((r) => r.ok, () => false);
    if (ok) return console.log("스테이징 API 상태 확인됨");
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  stop(`스테이징 API 가 답하지 않음: ${STAGING_API_URL}/v1/health`);
}

function rowCounts(): Record<string, number> {
  const sql = `select ${SEED_TABLES.map((t) => `(select count(*) from ${t}) as ${t}`).join(", ")}`;
  const out = wrangler(wranglerCall("api", ["d1", "execute", STAGING_DB, "--remote", "--json", "--command", sql]), true);
  try {
    return (JSON.parse(out) as { results: Record<string, number>[] }[])[0]?.results[0] ?? {};
  } catch {
    return {};
  }
}

function seed(reset: boolean) {
  const decision = seedDecision(rowCounts(), reset);
  if (!decision.ok) stop(decision.reason);
  console.log(`예상 D1 쓰기: ${reset ? "약 7만~9만 7천 줄" : `약 ${SEED_WRITES.toLocaleString("en-US")}줄`} (계정 하루 한도 10만 줄)`);
  const sql = execFileSync(process.execPath, [at("apps/api/load/seed.mjs")], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const sqlFile = at(".tmp/staging-seed.sql");
  mkdirSync(at(".tmp"), { recursive: true });
  writeFileSync(sqlFile, decision.clear.map((t) => `delete from ${t};\n`).join("") + sql);
  for (const call of jobCalls("seed", { sqlFile })) wrangler(call);
}

async function web() {
  await health();
  // --force: 저장해 둔 빌드를 다시 쓰면 자료를 다시 넣기 전 화면이 올라감
  run("npx", ["turbo", "run", "build", "--filter=@hav/web", "--force"], { env: { ...process.env, TRIPFX_API_URL: STAGING_API_URL } });
  // out 은 그대로 두고 복사본에만 검색 제외 머리글을 붙임
  const dir = at(".tmp/staging-web");
  rmSync(dir, { recursive: true, force: true });
  cpSync(at("apps/web/out"), dir, { recursive: true });
  const headers = join(dir, "_headers");
  writeFileSync(headers, stagingHeaders(existsSync(headers) ? readFileSync(headers, "utf8") : ""));
  for (const call of jobCalls("web")) wrangler(call);
}

const [job = "", ...flags] = process.argv.slice(2);
const reset = job === "seed" && flags.length === 1 && flags[0] === "--reset";
if (!JOBS.includes(job) || (flags.length > 0 && !reset)) stop("사용법: npm run staging -- check | migrate | seed [--reset] | api | web | secrets | clear-cache");

// .env.staging(git 무시 · 사용자가 만듦)이 있으면 읽음 · 이미 있는 환경 변수는 덮지 않음
if (existsSync(at(".env.staging"))) process.loadEnvFile(at(".env.staging"));

const problems = checkStaging({
  stagingApi: config("apps/api/wrangler.staging.jsonc"),
  stagingWeb: config("apps/web/wrangler.staging.jsonc"),
  prodApi: config("apps/api/wrangler.jsonc"),
  prodWeb: config("apps/web/wrangler.jsonc"),
  prodAdmin: config("apps/admin/wrangler.jsonc"),
});
if (problems.length) stop(["스테이징 설정 검사 실패", ...problems.map((p) => `- ${p.message}`)].join("\n"));
console.log("스테이징 설정 검사 통과");

if (job === "seed") seed(reset);
else if (job === "web") await web();
else if (job !== "check") {
  if (job === "secrets") for (const name of missingSecrets(process.env)) console.log(`${name} 없음`);
  for (const call of jobCalls(job as Job, { env: process.env })) wrangler(call);
  if (job === "api") await health();
}
