// 작업 0513 — 같은 커밋에 통과한 작업만 건너뜀: 틀리면 실패한 커밋이 통과로 보임
import { test } from "node:test";
import assert from "node:assert/strict";
import { DESIGN_STEP, passedJobs, reusableRun } from "./reuse-jobs.mjs";

const job = (name, conclusion, started_at, design) => ({ name, conclusion, started_at, steps: design === undefined ? [] : [{ name: `${DESIGN_STEP}${design}` }] });

test("마지막 결과가 success 인 작업만 · 건너뜀은 결과로 치지 않음", () => {
  const jobs = [
    job("lint", "failure", "2026-01-01T00:00:00Z"),
    job("lint", "success", "2026-01-01T01:00:00Z"),
    job("typecheck", "success", "2026-01-01T00:00:00Z"),
    job("typecheck", "failure", "2026-01-01T01:00:00Z"),
    job("harness", "success", "2026-01-01T00:00:00Z"),
    job("harness", "skipped", "2026-01-01T01:00:00Z"),
    job("storybook", "cancelled", "2026-01-01T00:00:00Z"),
  ];
  assert.deepEqual(passedJobs(jobs, "0"), ["lint", "harness"]);
  assert.deepEqual(passedJobs([...jobs].reverse(), "0"), ["lint", "harness"]);
});

test("prep · gate 는 통과해도 재사용하지 않음", () => {
  assert.deepEqual(passedJobs([job("prep", "success", "1"), job("gate", "success", "1")], "0"), []);
});

test("test · build-e2e 는 앞선 디자인 판정값이 지금과 같을 때만", () => {
  const jobs = [job("test", "success", "1", "1"), job("build-e2e", "success", "1", "1")];
  assert.deepEqual(passedJobs(jobs, "1"), ["test", "build-e2e"]);
  assert.deepEqual(passedJobs(jobs, "0"), []);
  assert.deepEqual(passedJobs(jobs, undefined), []);
  assert.deepEqual(passedJobs([job("test", "success", "1")], "0"), []);
});

test("읽는 실행: 지금 실행 제외 · 연결 PR 이 모두 develop 대상", () => {
  const run = (id, ...bases) => ({ id, pull_requests: bases.map((ref) => ({ base: { ref } })) });
  assert.equal(reusableRun(run(1, "develop"), "2"), true);
  assert.equal(reusableRun(run(2, "develop"), "2"), false);
  assert.equal(reusableRun(run(1, "main"), "2"), false);
  assert.equal(reusableRun(run(1, "develop", "main"), "2"), false);
  assert.equal(reusableRun(run(1), "2"), false);
});
