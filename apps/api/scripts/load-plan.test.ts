// 작업 0634 (#918) — 스테이징 부하 시험의 주소 판정 · 요청 상한 (테스트 먼저 · 구현은 load/plan.mjs)
// 정하는 모양 — k6 와 node 가 같이 읽는 순수 JS (node: · k6 가져오기 없음)
//   export const STAGING_API_URL                                  // staging-plan.ts 와 같은 값
//   export function assertTarget(base): "local" | "staging"       // http://127.0.0.1:<포트> 또는 STAGING_API_URL 과 정확히 같을 때만 · 아니면 throw
//   export const RUNS = { usual: 1, ramp: 1, clear: 3, bypass: 1 }   // 시나리오를 k6 로 몇 번 돌리는지
//   export function requestCap(name): number                      // 모든 회차를 합친 요청 상한 · 없는 이름은 throw
//   export function stagingScenarios(name): Record<string, k6 시나리오>   // 한 번 돌릴 때의 설정 · 없는 이름은 throw
//   export function stagingThresholds(): Record<string, unknown[]>        // 오류율 1% 를 넘으면 멈춤 (abortOnFail)
//   export function setupPaths(target, name, paths): string[]     // setup() 이 부를 경로
import { describe, expect, it } from "vitest";
import { STAGING_API_URL } from "./staging-plan";

type Name = "usual" | "ramp" | "clear" | "bypass";
type Scenario = { executor: string; vus: number; iterations?: number; duration?: string; maxDuration?: string; startTime?: string; gracefulStop?: string; exec: string };
type Plan = {
  STAGING_API_URL: string;
  RUNS: Record<Name, number>;
  assertTarget(base: unknown): "local" | "staging";
  requestCap(name: string): number;
  stagingScenarios(name: string): Record<string, Scenario>;
  stagingThresholds(): Record<string, (string | { threshold: string; abortOnFail?: boolean })[]>;
  setupPaths(target: "local" | "staging", name: string, paths: string[]): string[];
};
// 타입 선언 파일 없이 .mjs 를 읽으려고 경로를 변수로 둠
const PLAN = "../load/plan.mjs";
const plan = (await import(/* @vite-ignore */ PLAN)) as Plan;

const NAMES: Name[] = ["usual", "ramp", "clear", "bypass"];
const seconds = (v: string | undefined) => Number((v ?? "0s").replace(/s$/, ""));

describe("대상 주소", () => {
  it("스테이징 API 주소는 배포 명령과 같음", () => {
    expect(plan.STAGING_API_URL).toBe(STAGING_API_URL);
  });

  it("로컬과 스테이징 API 만 통과", () => {
    expect(plan.assertTarget("http://127.0.0.1:8799")).toBe("local");
    expect(plan.assertTarget(STAGING_API_URL)).toBe("staging");
  });

  it.each([
    "https://tripfx-api.developfff.workers.dev",
    "https://flapfx.com",
    "https://www.flapfx.com",
    "https://admin.flapfx.com",
    "https://staging.flapfx.com",
    "https://agents-auto-web.developfff.workers.dev",
    `${STAGING_API_URL}/`,
    `${STAGING_API_URL}/v1`,
    `${STAGING_API_URL}?x=1`,
    `${STAGING_API_URL}.example.com`,
    `${STAGING_API_URL}@tripfx-api.developfff.workers.dev`,
    STAGING_API_URL.replace("https:", "http:"),
    "https://tripfx-api-staging2.developfff.workers.dev",
    "https://xtripfx-api-staging.developfff.workers.dev",
    "http://localhost:8799",
    "http://127.0.0.1",
    "http://127.0.0.1:8799/v1",
    "http://127.0.0.1:8799.example.com",
    "http://127.0.0.1:8799@flapfx.com",
    "http://127x0x0x1:8799",
    "",
    undefined,
  ])("%s → 시작하지 않음", (base) => {
    expect(() => plan.assertTarget(base)).toThrow();
  });
});

describe("요청 상한", () => {
  it("시나리오별 상한과 회차", () => {
    expect(NAMES.map((n) => plan.requestCap(n))).toEqual([1800, 9600, 3900, 3000]);
    expect(plan.RUNS).toEqual({ usual: 1, ramp: 1, clear: 3, bypass: 1 });
  });

  it("합계 18,300 · 준비 요청(회차마다 9건)을 더해도 예산 20,763 안", () => {
    const total = NAMES.reduce((sum, n) => sum + plan.requestCap(n), 0);
    const setup = NAMES.reduce((sum, n) => sum + plan.RUNS[n] * plan.setupPaths("staging", n, Array.from({ length: 9 }, (_, i) => `/p${i}`)).length, 0);
    expect(total).toBe(18_300);
    expect(total + setup).toBeLessThanOrEqual(20_763);
  });

  it("없는 시나리오는 던짐", () => {
    expect(() => plan.requestCap("soak")).toThrow();
    expect(() => plan.stagingScenarios("soak")).toThrow();
  });
});

describe("스테이징 시나리오 (한 번 돌릴 때)", () => {
  const list = (n: Name) => Object.values(plan.stagingScenarios(n));
  /** 그 설정으로 나갈 수 있는 가장 많은 요청 수 — 1초 쉬는 usual 만 시간으로, 나머지는 횟수로 막음 */
  const most = (n: Name, s: Scenario) => (n === "usual" && s.executor === "constant-vus" ? s.vus * seconds(s.duration) : s.iterations!);

  it.each(NAMES)("%s: 설정이 상한을 넘지 않음 · 캐시 비우기 요청 없음", (name) => {
    const all = list(name);
    expect(all.reduce((sum, s) => sum + most(name, s), 0) * plan.RUNS[name]).toBe(plan.requestCap(name));
    for (const s of all) {
      expect(s.exec).not.toBe("clearCache");
      if (name !== "usual") expect(s.executor).toBe("shared-iterations");
    }
  });

  it("usual: 10명 · 180초 (1초 쉼)", () => {
    expect(list("usual")).toEqual([expect.objectContaining({ executor: "constant-vus", vus: 10, duration: "180s", exec: "usual" })]);
  });

  it("ramp: 10 → 50 → 100 → 200 · 단계마다 2,400건 · 60초 안 · 사이 5초", () => {
    const stages = list("ramp");
    expect(Object.keys(plan.stagingScenarios("ramp"))).toEqual(["vus_10", "vus_50", "vus_100", "vus_200"]);
    expect(stages.map((s) => [s.vus, s.iterations, s.maxDuration, s.exec])).toEqual([10, 50, 100, 200].map((v) => [v, 2400, "60s", "load"]));
    stages.slice(1).forEach((s, i) => expect(seconds(s.startTime) - seconds(stages[i]!.startTime)).toBeGreaterThanOrEqual(65));
    for (const s of stages) expect(seconds(s.gracefulStop ?? "30s")).toBeLessThanOrEqual(5);
  });

  it("clear: 100명 · 회차마다 1,300건 · bypass: 50명 · 3,000건", () => {
    expect(list("clear")).toEqual([expect.objectContaining({ vus: 100, iterations: 1300, maxDuration: "60s", exec: "load" })]);
    expect(list("bypass")).toEqual([expect.objectContaining({ vus: 50, iterations: 3000, maxDuration: "60s", exec: "bypass" })]);
  });

  it("오류율 1% 를 넘으면 멈춤", () => {
    const rules = plan.stagingThresholds().http_req_failed!;
    expect(rules).toEqual([expect.objectContaining({ abortOnFail: true, threshold: expect.stringMatching(/^rate<=?0\.01$/) })]);
  });
});

describe("setup 이 부르는 경로", () => {
  const paths = ["/v1/a", "/v1/b"];

  it("로컬은 지금처럼 캐시를 비우고 경로를 채움", () => {
    for (const name of NAMES) expect(plan.setupPaths("local", name, paths)).toEqual(["/__load/clear", ...paths]);
  });

  it("스테이징은 /__load/clear 를 부르지 않음 · clear 는 채우지도 않음", () => {
    for (const name of ["usual", "ramp", "bypass"]) expect(plan.setupPaths("staging", name, paths)).toEqual(paths);
    expect(plan.setupPaths("staging", "clear", paths)).toEqual([]);
  });
});
