// 새 작업 폴더 — node .agents/scripts/new-spec.mjs <이름> [--full]
//   기본: prd.md · sdd.md (작은 작업) / --full: 여기에 trace.md (큰 작업)
//   번호 = 로컬 작업 폴더 · 작업 브랜치(로컬 · 원격 task/NNNN- · admin-NNNN-) · 열린 PR 제목("작업 NNNN:") 중 가장 큰 번호 + 1 (작업 0440 · 머지 안 된 작업과 겹치던 것)
//   지금 브랜치가 같은 이름의 작업 브랜치(task/NNNN-이름 · admin-NNNN-이름)이고 NNNN 폴더가 없으면 그 번호를 씀 (작업 0482)
//   네트워크 · gh 가 안 되면 경고 한 줄만 남기고 아는 것으로 정함
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT } from "./lib.mjs";

/** 다음 작업 번호 "0001" — dirs: 작업 폴더 이름 · branches: 브랜치 이름 · titles: 열린 PR 제목 · 번호가 없는 이름은 무시 */
export function nextSpecId({ dirs = [], branches = [], titles = [] }) {
  const pick = (list, re) => list.map((s) => re.exec(s)?.[1]).filter(Boolean).map(Number);
  const ids = [...pick(dirs, /^(\d{4})-/), ...pick(branches, /(?:^|\/)(?:task\/|admin-)(\d{4})-/), ...pick(titles, /^작업 (\d{4}):/)];
  return String(Math.max(0, ...ids) + 1).padStart(4, "0");
}

/** 먼저 만들어 둔 이 작업의 브랜치 번호 — 지금 브랜치 이름이 같고 그 번호의 작업 폴더가 아직 없을 때만 · 아니면 null */
export function currentBranchId({ branch = "", name, dirs = [] }) {
  const m = /^(?:task\/|admin-)(\d{4})-(.+)$/.exec(branch);
  return m && m[2] === name && !dirs.some((d) => d.startsWith(`${m[1]}-`)) ? m[1] : null;
}

/** 명령 출력 — 실패 · 시간 초과면 null */
function run(cmd, args) {
  try {
    return execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 10_000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  } catch {
    return null;
  }
}

function branchNames() {
  if (run("git", ["fetch", "--quiet", "origin"]) === null) console.warn("경고: 원격을 받지 못했습니다. 마지막으로 받은 브랜치 목록으로 번호를 정합니다.");
  return (run("git", ["for-each-ref", "--format=%(refname:short)", "refs/heads", "refs/remotes"]) ?? "").split("\n");
}

function openTitles() {
  try {
    const out = run("gh", ["pr", "list", "--state", "open", "--limit", "200", "--json", "title"]);
    if (out !== null) return JSON.parse(out).map((p) => p.title);
  } catch {
    // 아래 경고
  }
  console.warn("경고: 열린 PR 목록을 받지 못했습니다(gh). PR 제목은 빼고 번호를 정합니다.");
  return [];
}

function main() {
  const full = process.argv.includes("--full");
  const name = (process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "").trim().toLowerCase().replace(/[^a-z0-9가-힣-]+/g, "-").replace(/^-|-$/g, "");
  if (!name) { console.error("사용법: npm run spec:new -- <이름>   예) npm run spec:new -- cart-qty [--full]"); process.exit(2); }
  const specs = join(ROOT, ".agents/specs");
  const dirs = readdirSync(specs);
  const branch = (run("git", ["branch", "--show-current"]) ?? "").trim();
  const id = currentBranchId({ branch, name, dirs }) ?? nextSpecId({ dirs, branches: branchNames(), titles: openTitles() });
  const dir = join(specs, `${id}-${name}`);
  if (existsSync(dir)) { console.error(`이미 있음: ${dir}`); process.exit(1); }
  cpSync(join(specs, full ? "_template-full" : "_template"), dir, { recursive: true, filter: (src) => !src.endsWith("request.md") });
  console.log(`만듦: .agents/specs/${id}-${name}/ (${full ? "Full Loop: prd · sdd · trace" : "Quick Loop: prd · sdd"})\n브랜치: git switch -c task/${id}-${name}`);
}

// 테스트가 불러올 때는 만들지 않음
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
