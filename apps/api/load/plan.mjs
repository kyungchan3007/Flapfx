// 부하 시험의 판정과 숫자 (작업 0634) — 순수 모듈 · api.k6.mjs 와 단위 테스트가 같이 씀
import { STAGING_API_URL } from "../scripts/staging-plan.ts";

export { STAGING_API_URL };

const LOCAL = /^http:\/\/127\.0\.0\.1:\d+$/;

/** 로컬(127.0.0.1)이나 스테이징 API 주소와 정확히 같을 때만 통과 — 운영에 부하를 주지 않게 · 'local' | 'staging' */
export function assertTarget(base) {
  if (base === STAGING_API_URL) return "staging";
  if (typeof base === "string" && LOCAL.test(base)) return "local";
  throw new Error(`로컬 주소(127.0.0.1)나 스테이징 API(${STAGING_API_URL})에서만 실행합니다: ${base}`);
}

const MAX_SECONDS = 60; // 단계마다 최대 시간
const GAP_SECONDS = 5; // 단계 사이
const RAMP = [10, 50, 100, 200];
const USUAL = { vus: 10, seconds: 180 }; // 1초 쉼이 있어 최대 10 × 180 건

// 상한이 있는 것은 shared-iterations 로 요청 수를 고정
const fixed = (vus, iterations, exec, startTime = 0) => ({
  executor: "shared-iterations",
  vus,
  iterations,
  maxDuration: `${MAX_SECONDS}s`,
  startTime: `${startTime}s`,
  gracefulStop: "0s",
  exec,
});

const STAGING = {
  usual: { usual: { executor: "constant-vus", vus: USUAL.vus, duration: `${USUAL.seconds}s`, exec: "usual", gracefulStop: "5s" } },
  ramp: Object.fromEntries(RAMP.map((vus, i) => [`vus_${vus}`, fixed(vus, 2400, "load", i * (MAX_SECONDS + GAP_SECONDS))])),
  clear: { clear: fixed(100, 1300, "load") },
  bypass: { bypass: fixed(50, 3000, "bypass") },
};

/** 시나리오를 몇 번 돌리는지 — clear 는 회마다 캐시를 비운 뒤 다시 */
export const RUNS = { usual: 1, ramp: 1, clear: 3, bypass: 1 };

export function stagingScenarios(name) {
  if (!Object.hasOwn(STAGING, name)) throw new Error(`없는 시나리오: ${name}`);
  return STAGING[name];
}

/** 시나리오의 요청 상한 (반복 실행 포함 · 준비 요청 제외) */
export function requestCap(name) {
  const perRun = Object.values(stagingScenarios(name)).reduce((sum, s) => sum + (s.iterations ?? USUAL.vus * USUAL.seconds), 0);
  return perRun * RUNS[name];
}

/** 오류율이 1% 를 넘으면 멈춤 */
export const stagingThresholds = () => ({ http_req_failed: [{ threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "2s" }] });

/** setup() 이 부를 경로 — 스테이징에는 비우는 경로가 없고(npm run staging -- clear-cache), clear 는 비운 직후 몰림을 재야 해 채우지도 않음 */
export function setupPaths(target, name, paths) {
  if (target === "local") return ["/__load/clear", ...paths];
  return name === "clear" ? [] : paths;
}
