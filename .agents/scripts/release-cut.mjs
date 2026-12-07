// 운영 반영 브랜치 만들기 (작업 0499 6단계) — origin/develop 을 통째로 release/YYYYMMDD(-n) 로 · 골라 옮기는 일(cherry-pick) 없음
//   develop 에서 이미 gate · 전체 e2e 를 거친 조합을 그대로 main 으로 보냄 · 미완성 기능은 기능 플래그(apps/web/src/shared/flags.ts)로 꺼 둠
//   브랜치 이름은 붙여 쓴 8자리 날짜: "2026-12-07" 처럼 쓰면 앞의 2026 이 작업 번호로 읽힘(currentSpec) · 같은 날 또 만들면 -2 · -3
//   CLI: node .agents/scripts/release-cut.mjs [--dry] [--today YYYY-MM-DD]
//     기본: origin/develop 가 가리키는 곳에서 로컬 브랜치를 만들고(지금 브랜치는 바꾸지 않음 · push 는 안 함) 계획을 출력
//     --dry: 아무것도 만들지 않고 같은 계획만 · origin/develop 이 없으면 종료 1
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { ROOT } from "./lib.mjs";

/** "2026-12-07" + 이미 있는 브랜치 이름들 → "release/20261207" · 있으면 "-2" · "-3" */
export function releaseBranch(date, existing) {
  const base = `release/${date.replaceAll("-", "")}`;
  if (!existing.includes(base)) return base;
  for (let n = 2; ; n++) if (!existing.includes(`${base}-${n}`)) return `${base}-${n}`;
}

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
      `git branch ${branch} origin/develop`,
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
  if (!dry) git("branch", plan.branch, "origin/develop");
  console.log(`${dry ? "(계획만 · 아무것도 만들지 않음)" : `로컬 브랜치 ${plan.branch} 를 origin/develop 에서 만듦 (push 안 함)`}`);
  console.log(`\n제목 틀: ${plan.title}\n\n본문 틀:\n${plan.body}\n실행할 명령:\n${plan.commands.map((c) => `  ${c}`).join("\n")}\n\n확인:\n${plan.notes.map((c) => `  - ${c}`).join("\n")}`);
}
