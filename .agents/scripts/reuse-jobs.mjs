// 같은 커밋에 이미 통과한 검사 작업 고르기 (작업 0513) — develop 대상 PR 에서 checks.yml 의 prep 이 부름
//   같은 head 커밋의 checks.yml PR 실행들에서, 건너뜀을 뺀 마지막 결과가 success 인 작업만 다시 돌지 않음
//   prep(작업 기록 · 보호 파일 승인)은 재사용하지 않고 늘 새로 · 읽지 못하면 빈 값(전부 돎)
//   test · build-e2e 는 design 여부에 따라 막는 범위가 달라, 앞선 작업의 단계 이름에 남은 판정값이 지금과 같을 때만 · 확인 못 하면 다시 돎
//   node .agents/scripts/reuse-jobs.mjs → done=,typecheck,lint, 한 줄 (GITHUB_OUTPUT 이 있으면 거기에도)
//     환경 변수: GITHUB_REPOSITORY · HEAD_SHA · GITHUB_RUN_ID · GH_TOKEN · PLAN_DESIGN(지금 판정값 0 | 1)
import { execFileSync } from "node:child_process";
import { appendFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const REUSABLE = ["typecheck", "lint", "harness", "test", "build-e2e", "storybook"];
const BY_DESIGN = ["test", "build-e2e"];
/** checks.yml 이 BY_DESIGN 작업에 두는 단계 이름의 앞부분 — 뒤에 판정값 */
export const DESIGN_STEP = "디자인 판정값 ";

/** 읽어도 되는 실행 — 지금 실행이 아니고, 연결된 PR 이 모두 develop 대상 (main PR 의 build-e2e 는 build 만이라 섞지 않음) */
export const reusableRun = (run, currentId) => String(run.id) !== String(currentId) && run.pull_requests?.length > 0 && run.pull_requests.every((p) => p.base?.ref === "develop");

const sameDesign = (job, design) => ["0", "1"].includes(design) && Boolean(job.steps?.some((s) => s.name === `${DESIGN_STEP}${design}`));

/**
 * @param {{name: string, conclusion: string | null, started_at: string, steps?: {name: string}[]}[]} jobs
 * @param {string | undefined} design 지금 실행의 판정값
 * @returns {string[]} REUSABLE 순서
 */
export function passedJobs(jobs, design) {
  const last = new Map();
  for (const j of [...jobs].sort((a, b) => String(a.started_at).localeCompare(String(b.started_at)))) {
    if (j.conclusion !== "skipped") last.set(j.name, j);
  }
  return REUSABLE.filter((name) => last.get(name)?.conclusion === "success" && (!BY_DESIGN.includes(name) || sameDesign(last.get(name), design)));
}

function readJobs({ GITHUB_REPOSITORY: repo, HEAD_SHA: sha, GITHUB_RUN_ID: runId }) {
  if (!repo || !sha) throw new Error("GITHUB_REPOSITORY · HEAD_SHA 없음");
  const api = (path) => JSON.parse(execFileSync("gh", ["api", `repos/${repo}/actions/${path}`], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }));
  const { workflow_runs: runs } = api(`workflows/checks.yml/runs?head_sha=${sha}&event=pull_request&per_page=100`);
  return runs.filter((r) => reusableRun(r, runId)).flatMap((r) => api(`runs/${r.id}/jobs?per_page=100`).jobs);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let passed = [];
  try {
    passed = passedJobs(readJobs(process.env), process.env.PLAN_DESIGN);
    console.error(passed.length ? `같은 커밋에 이미 통과해 건너뜀: ${passed.join(" · ")}` : "재사용할 결과 없음 — 전부 돎");
  } catch (e) {
    console.error(`앞선 결과를 읽지 못해 전부 돎: ${e.message}`);
  }
  const line = `done=,${passed.map((n) => `${n},`).join("")}`;
  console.log(line);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${line}\n`);
}
