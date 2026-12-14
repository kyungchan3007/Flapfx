// 운영 반영 브랜치 만들기 (작업 0499 6단계) — origin/develop 을 통째로 release/YYYYMMDD(-n) 로 · 골라 옮기는 일(cherry-pick) 없음
//   develop 에서 이미 gate · 전체 e2e 를 거친 조합을 그대로 main 으로 보냄 · 미완성 기능은 기능 플래그(apps/web/src/shared/flags.ts)로 꺼 둠
//   브랜치 이름은 붙여 쓴 8자리 날짜: "2026-12-07" 처럼 쓰면 앞의 2026 이 작업 번호로 읽힘(currentSpec) · 같은 날 또 만들면 -2 · -3
//   CLI: node .agents/scripts/release-cut.mjs [--dry] [--today YYYY-MM-DD]
//     기본: origin/develop 가 가리키는 곳에서 로컬 브랜치를 만들고(지금 브랜치는 바꾸지 않음 · push 는 안 함) 계획을 출력
//     --dry: 아무것도 만들지 않고 같은 계획만 · origin/develop 이 없으면 종료 1
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./lib.mjs";

/** "2026-12-07" + 이미 있는 브랜치 이름들 → "release/20261207" · 있으면 "-2" · "-3" */
export function releaseBranch(date, existing) {
  const base = `release/${date.replaceAll("-", "")}`;
  if (!existing.includes(base)) return base;
  for (let n = 2; ; n++) if (!existing.includes(`${base}-${n}`)) return `${base}-${n}`;
}

// develop 에만 두는 경로 (작업 0499 9단계 · 사용자 결정 12-07) — release 에서 main 판으로 맞춤 (폴더는 끝에 /)
//   작업표(.agents/specs/**/task.md) · 알리기(docs/marketing/) · 측정 자료 문서(docs/geo-measurement.md · docs/data-health.md) 는 아래 폴더 안에 있어 따로 적지 않음
export const DEV_ONLY_PATHS = ["rigs/", ".claude/", "HANDOFF.md", "AGENTS.md", "CLAUDE.md", ".agents/specs/", ".agents/orchestration/", "docs/", "storybook/", ".husky/"];

export const isDevOnly = (path) => DEV_ONLY_PATHS.some((p) => (p.endsWith("/") ? path.startsWith(p) : path === p));

/** develop · main 의 파일 목록 → remove(develop 에만 있는 dev 전용 파일 · 지움) · restore(main 에 있는 dev 전용 파일 · main 판으로) */
export function stripPlan({ developFiles, mainFiles }) {
  const main = new Set(mainFiles);
  const sort = (a) => [...new Set(a)].sort();
  return {
    remove: sort(developFiles.filter((f) => isDevOnly(f) && !main.has(f))),
    restore: sort(mainFiles.filter(isDevOnly)),
  };
}

/** release 의 파일 목록 (빼기 커밋 뒤) */
export function releaseFiles({ developFiles, mainFiles }) {
  const { remove, restore } = stripPlan({ developFiles, mainFiles });
  const gone = new Set(remove);
  return [...new Set([...developFiles.filter((f) => !gone.has(f)), ...restore])].sort();
}

export const STRIP_MESSAGE = "운영 반영: develop 전용 경로 빼기";

const nOf = (branch) => Number(branch.match(/-(\d+)$/)?.[1] ?? 1);

export const prTitle = (date, n) => `운영 반영 ${date} (${n}): `;

export function prBody() {
  return ["## 바뀐 화면", "- ", "", "## 버전 등급", "- @hav/api · @hav/ui 등급과 근거 (기록 없음이면 이유)", ""].join("\n");
}

export function planRelease({ date, existing }) {
  const branch = releaseBranch(date, existing);
  const n = nOf(branch);
  const title = prTitle(date, n);
  return {
    branch,
    n,
    title,
    body: prBody(),
    commands: [
      "git fetch origin develop",
      `git branch ${branch} origin/develop  (이어서 develop 전용 경로를 main 판으로 맞춘 커밋 하나)`,
      `git push -u origin ${branch}`,
      `gh pr create --base main --head ${branch} --title "${title.trim()} <내용>" --body-file <본문 파일>`,
    ],
    notes: [
      "origin/develop 최신 커밋의 gate 통과를 확인한 뒤 올림",
      "develop-e2e(develop push 전체 e2e) 가 성공했는지 확인한 뒤 올림",
    ],
  };
}

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

const lsFiles = (ref) => git("ls-tree", "-r", "-z", "--name-only", ref).split("\0").filter(Boolean);

/** release 브랜치 위에 빼기 커밋 하나 (작업 폴더 · 현재 브랜치를 건드리지 않음 · 임시 인덱스) → 커밋 번호 또는 null(바뀐 것 없음) */
function stripCommit(branch, plan) {
  mkdirSync(join(ROOT, ".tmp"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".tmp", "release-cut-"));
  const env = { ...process.env, GIT_INDEX_FILE: join(dir, "index") };
  const g = (args, input) => execFileSync("git", args, { cwd: ROOT, env, encoding: "utf8", input, stdio: ["pipe", "pipe", "pipe"] }).trim();
  try {
    g(["read-tree", "origin/develop"]);
    for (const f of plan.remove) g(["update-index", "--force-remove", "--", f]);
    if (plan.restore.length) {
      const info = g(["ls-tree", "-r", "origin/main", "--", ...plan.restore]).split("\n").filter(Boolean).map((l) => {
        const [meta, path] = l.split("\t");
        const [mode, , sha] = meta.split(" ");
        return `${mode} ${sha}\t${path}`;
      });
      g(["update-index", "--index-info"], `${info.join("\n")}\n`);
    }
    const tree = g(["write-tree"]);
    if (tree === git("rev-parse", "origin/develop^{tree}")) return null;
    const commit = g(["commit-tree", tree, "-p", "origin/develop", "-m", STRIP_MESSAGE]);
    git("update-ref", `refs/heads/${branch}`, commit);
    return commit;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function existingReleaseBranches() {
  const local = git("branch", "--list", "release/*", "--format=%(refname:short)").split("\n");
  const remote = git("branch", "-r", "--list", "origin/release/*", "--format=%(refname:short)").split("\n").map((b) => b.replace(/^origin\//, ""));
  return [...local, ...remote].filter(Boolean);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const i = args.indexOf("--today");
  const today = i >= 0 ? args[i + 1] : new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
  try {
    git("rev-parse", "--verify", "-q", "origin/develop");
  } catch {
    console.error("origin/develop 을 찾지 못함 · git fetch origin develop 뒤 다시 실행");
    process.exit(1);
  }
  const plan = planRelease({ date: today, existing: existingReleaseBranches() });
  let hasMain = true;
  try {
    git("rev-parse", "--verify", "-q", "origin/main");
  } catch {
    hasMain = false; // main 이 없으면 develop 전용 파일을 모두 지움
  }
  const strip = stripPlan({ developFiles: lsFiles("origin/develop"), mainFiles: hasMain ? lsFiles("origin/main") : [] });
  let commit = null;
  if (!dry) {
    git("branch", plan.branch, "origin/develop");
    commit = stripCommit(plan.branch, strip);
  }
  console.log(`${dry ? "(계획만 · 아무것도 만들지 않음)" : `로컬 브랜치 ${plan.branch} 를 origin/develop 에서 만듦 (push 안 함)`}`);
  if (dry) console.log(`지울 파일:\n${strip.remove.map((f) => `  ${f}`).join("\n") || "  (없음)"}\nmain 판으로 되돌릴 파일:\n${strip.restore.map((f) => `  ${f}`).join("\n") || "  (없음)"}\n`);
  console.log(`develop 전용 경로 빼기: 지움 ${strip.remove.length}개 · main 판으로 맞춤 ${strip.restore.length}개${dry ? "" : commit ? ` · 커밋 ${commit.slice(0, 8)}` : " · 바뀐 것 없어 커밋 없음"}`);
  console.log(`\n제목 틀: ${plan.title}\n\n본문 틀:\n${plan.body}\n실행할 명령:\n${plan.commands.map((c) => `  ${c}`).join("\n")}\n\n확인:\n${plan.notes.map((c) => `  - ${c}`).join("\n")}`);
}
