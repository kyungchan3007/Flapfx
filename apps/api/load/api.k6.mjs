// API 부하 테스트 (작업 0624 · 0634) — 로컬(127.0.0.1)과 스테이징 API 에서만 · 판정과 숫자는 plan.mjs · 실행 방법은 README.md
//   k6 run -e SCENARIO=usual|ramp|clear|bypass [-e BASE=<주소>] api.k6.mjs
import { check, sleep } from "k6";
import http from "k6/http";
import { Counter } from "k6/metrics";
import { assertTarget, setupPaths, stagingScenarios, stagingThresholds } from "./plan.mjs";

const BASE = __ENV.BASE || "http://127.0.0.1:8799";
const TARGET = assertTarget(BASE);
const STAGING = TARGET === "staging";

const PATHS = [
  "/v1/fx/latest",
  "/v1/fx/changes?days=30",
  "/v1/fx/USD/history?days=365",
  "/v1/fx/JPY/history?days=365",
  "/v1/signal",
  "/v1/signal/USD",
  "/v1/prices/levels?base=KOR",
  "/v1/airfare/calendar",
  "/v1/indicators/kcs-import:USD?limit=52",
];
const LEVELS = [10, 50, 100, 200];
const STAGE = 45;

const hold = (vus, seconds, exec, startTime = 0) => ({ executor: "constant-vus", vus, duration: `${seconds}s`, startTime: `${startTime}s`, exec, gracefulStop: "5s" });

const SCENARIOS = {
  usual: { usual: hold(10, 180, "usual") },
  ramp: Object.fromEntries(LEVELS.map((v, i) => [`vus_${v}`, hold(v, STAGE, "load", i * (STAGE + 5))])),
  clear: {
    clear: hold(100, 60, "load"),
    clearer: { executor: "constant-arrival-rate", rate: 1, timeUnit: "10s", duration: "59s", startTime: "1s", preAllocatedVUs: 1, exec: "clearCache" },
  },
  bypass: { bypass: hold(50, 60, "bypass") },
};
const scenario = __ENV.SCENARIO || "usual";
if (!SCENARIOS[scenario]) throw new Error(`없는 시나리오: ${scenario}`);
// 스테이징은 요청 수를 고정한 표를 씀 (계정 한도를 운영과 나눠 씀)
const scenarios = STAGING ? stagingScenarios(scenario) : SCENARIOS[scenario];

const hits = new Counter("cache_hit");
const misses = new Counter("cache_miss");
// 스테이징 기록용 — 상태 코드 · x-cache 별 건수 (0 = 연결 실패 · 429 = 계정 한도 · 503 = CPU 초과 등)
const STATUSES = [0, 200, 429, 500, 502, 503, 504];
const statuses = Object.fromEntries([...STATUSES, "other"].map((s) => [s, new Counter(`status_${s}`)]));
const xCache = Object.fromEntries(["hit", "miss", "none"].map((v) => [v, new Counter(`x_cache_${v}`)]));

// 시나리오마다 따로 집계하려면 k6 에서는 그 태그의 기준이 있어야 함
// 스테이징은 오류 1% 를 넘으면 멈춤
const thresholds = STAGING ? stagingThresholds() : { http_req_failed: [{ threshold: "rate<0.05", abortOnFail: true, delayAbortEval: "10s" }] };
for (const name of Object.keys(scenarios)) {
  if (name === "clearer") continue;
  thresholds[`http_req_failed{scenario:${name}}`] = ["rate<0.01"];
  thresholds[`http_req_duration{scenario:${name}}`] = ["p(95)<500"];
  thresholds[`http_reqs{scenario:${name}}`] = ["count>0"];
}

export const options = { scenarios, thresholds, summaryTrendStats: ["med", "p(95)", "p(99)", "max"] };

/** 측정 전에 캐시를 비우고 경로마다 한 번 불러 채움 — 처음 한 번의 느림이 섞이지 않게 */
export function setup() {
  for (const p of setupPaths(TARGET, scenario, PATHS)) {
    const r = http.get(BASE + p);
    if (r.status !== 200) throw new Error(`${p} → ${r.status}`);
  }
}

function get(path) {
  const r = http.get(BASE + path, { tags: { name: path.split("?")[0] } });
  check(r, { "200 응답": (x) => x.status === 200 });
  const cache = r.headers["X-Cache"];
  (cache === "hit" ? hits : misses).add(1);
  (statuses[r.status] ?? statuses.other).add(1);
  (xCache[cache] ?? xCache.none).add(1);
}

const pick = () => PATHS[Math.floor(Math.random() * PATHS.length)];

export function usual() {
  get(pick());
  sleep(1);
}

export function load() {
  get(pick());
}

export function bypass() {
  const p = pick();
  get(`${p}${p.includes("?") ? "&" : "?"}x=${__VU}-${__ITER}`);
}

export function clearCache() {
  http.get(`${BASE}/__load/clear`);
}

// 결과를 파일로 — 스테이징에서만 (로컬은 k6 기본 요약 그대로) · 폴더는 미리 만들어 둠
function stagingSummary(data) {
  const count = (name) => data.metrics[name]?.values.count ?? 0;
  const result = {
    scenario,
    base: BASE,
    status: Object.fromEntries(Object.keys(statuses).map((s) => [s, count(`status_${s}`)])),
    xCache: Object.fromEntries(Object.keys(xCache).map((v) => [v, count(`x_cache_${v}`)])),
    metrics: data.metrics,
  };
  const file = `${__ENV.OUT || "../../.tmp/load-staging"}/${scenario}${__ENV.RUN ? `-${__ENV.RUN}` : ""}.json`;
  return { stdout: `${JSON.stringify({ scenario, status: result.status, xCache: result.xCache, duration: data.metrics.http_req_duration?.values }, null, 2)}\n`, [file]: JSON.stringify(result, null, 2) };
}

// 아무것도 돌려주지 않으면 k6 기본 요약이 나감
export function handleSummary(data) {
  return STAGING ? stagingSummary(data) : undefined;
}
