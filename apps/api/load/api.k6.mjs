// API 부하 테스트 (작업 0624) — 로컬 전용: 127.0.0.1 이 아니면 시작하지 않음 · 실행 방법은 README.md
//   k6 run -e SCENARIO=usual|ramp|clear|bypass api.k6.mjs
//   k6 run -e SCENARIO=collect -e CLEAR=all|scoped api.k6.mjs
import { check, sleep } from "k6";
import http from "k6/http";
import { Counter } from "k6/metrics";

const BASE = __ENV.BASE || "http://127.0.0.1:8799";
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(BASE)) throw new Error("로컬 주소(127.0.0.1)에서만 실행합니다");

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
// 월 · 수 · 금 첫 회차의 저장 순서 (환율 2 · 과세환율 1 · 항공권 공항 8) — 5초 간격으로 재현 (작업 0637)
const SAVES = ["fx", "fx", "indicators", ...Array(8).fill("airfare")];
const CLEAR = __ENV.CLEAR || "scoped";
if (CLEAR !== "all" && CLEAR !== "scoped") throw new Error(`CLEAR 는 all 또는 scoped: ${CLEAR}`);

const hold = (vus, seconds, exec, startTime = 0) => ({ executor: "constant-vus", vus, duration: `${seconds}s`, startTime: `${startTime}s`, exec, gracefulStop: "5s" });

const SCENARIOS = {
  usual: { usual: hold(10, 180, "usual") },
  ramp: Object.fromEntries(LEVELS.map((v, i) => [`vus_${v}`, hold(v, STAGE, "load", i * (STAGE + 5))])),
  clear: {
    clear: hold(100, 60, "load"),
    clearer: { executor: "constant-arrival-rate", rate: 1, timeUnit: "10s", duration: "59s", startTime: "1s", preAllocatedVUs: 1, exec: "clearCache" },
  },
  bypass: { bypass: hold(50, 60, "bypass") },
  collect: {
    collect: hold(100, 60, "load"),
    clearer: { executor: "per-vu-iterations", vus: 1, iterations: SAVES.length, startTime: "1s", maxDuration: "59s", exec: "save" },
  },
};
const scenario = __ENV.SCENARIO || "usual";
const scenarios = SCENARIOS[scenario];
if (!scenarios) throw new Error(`없는 시나리오: ${scenario}`);

const hits = new Counter("cache_hit");
const misses = new Counter("cache_miss");

// 시나리오마다 따로 집계하려면 k6 에서는 그 태그의 기준이 있어야 함
const thresholds = { http_req_failed: [{ threshold: "rate<0.05", abortOnFail: true, delayAbortEval: "10s" }] };
for (const name of Object.keys(scenarios)) {
  if (name === "clearer") continue;
  thresholds[`http_req_failed{scenario:${name}}`] = ["rate<0.01"];
  thresholds[`http_req_duration{scenario:${name}}`] = ["p(95)<500"];
  thresholds[`http_reqs{scenario:${name}}`] = ["count>0"];
}

// 경로마다 DB 를 읽은 횟수를 요약에 보이려면 태그의 기준이 있어야 함
if (scenario === "collect") for (const p of PATHS) thresholds[`cache_miss{name:${p.split("?")[0]}}`] = ["count>=0"];

export const options = { scenarios, thresholds, summaryTrendStats: ["med", "p(95)", "p(99)", "max"] };

/** 측정 전에 캐시를 비우고 경로마다 한 번 불러 채움 — 처음 한 번의 느림이 섞이지 않게 */
export function setup() {
  http.get(`${BASE}/__load/clear`);
  for (const p of PATHS) {
    const r = http.get(BASE + p);
    if (r.status !== 200) throw new Error(`${p} → ${r.status}`);
  }
}

function get(path) {
  const tags = { name: path.split("?")[0] };
  const r = http.get(BASE + path, { tags });
  check(r, { "200 응답": (x) => x.status === 200 });
  (r.headers["X-Cache"] === "hit" ? hits : misses).add(1, tags);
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

export function save() {
  const query = CLEAR === "scoped" ? `?data=${SAVES[__ITER]}` : "";
  const r = http.get(`${BASE}/__load/clear${query}`, { tags: { name: "/__load/clear" } });
  check(r, { "비우기 200": (x) => x.status === 200 });
  sleep(5);
}
