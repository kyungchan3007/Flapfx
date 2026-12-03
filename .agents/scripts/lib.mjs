// 하네스 공통 — git 변경 목록 · glob · 현재 작업(spec) 찾기
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const ROOT = process.env.CLAUDE_PROJECT_DIR || process.cwd();

export function git(args, cwd = ROOT) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trimEnd(); // 앞 공백은 status 형식의 일부라 자르지 않음
  } catch {
    return "";
  }
}

/**
 * 비교 기준: 대상 브랜치와의 갈림점 (작업 0244)
 *   CI(PR) — GITHUB_BASE_REF 가 있으면 origin/<그것> 과의 갈림점 (대상 main 이면 develop 에만 있던 변경도 바뀐 파일에 들어옴)
 *   로컬 — origin/develop → origin/main 순서로 첫 갈림점 (작업 브랜치는 origin/develop 에서 땀)
 *   가리키는 브랜치가 없으면 로컬 규칙으로 (죽지 않음) · 그 브랜치 위에서 작업 중이면 HEAD
 *   CI(push) — 푸시 직전 커밋(이벤트의 before)과 비교 (작업 0434)
 *     main 을 골라 반영(cherry-pick)한 뒤로 main 과 develop 갈림점이 예전에 머물러, 이미 승인돼 들어간 보호 파일이 매번 바뀐 파일로 잡혀 main 푸시 gate 가 실패하던 것
 */
export function baseRef(cwd = ROOT, env = process.env) {
  const before = pushBefore(cwd, env);
  if (before) return before;
  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"], cwd);
  const wanted = env.GITHUB_BASE_REF ? [`origin/${env.GITHUB_BASE_REF}`] : [];
  for (const ref of [...wanted, "origin/develop", "origin/main", "develop", "main", "origin/master", "master"]) {
    if (branch === ref.replace("origin/", "")) return git(["rev-parse", "--verify", "-q", "HEAD"], cwd) || null;
    const mb = git(["merge-base", "HEAD", ref], cwd);
    if (mb) return mb;
  }
  return git(["rev-parse", "--verify", "-q", "HEAD"], cwd) || null;
}

/** CI push 이벤트의 푸시 직전 커밋 — 없거나(새 브랜치 0000…) 저장소에 없으면 null */
export function pushBefore(cwd = ROOT, env = process.env) {
  if (env.GITHUB_EVENT_NAME !== "push" || !env.GITHUB_EVENT_PATH || !existsSync(env.GITHUB_EVENT_PATH)) return null;
  let before = "";
  try {
    before = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8")).before || "";
  } catch {
    return null;
  }
  if (!/^[0-9a-f]{40}$/.test(before) || /^0+$/.test(before)) return null;
  return git(["rev-parse", "--verify", "-q", `${before}^{commit}`], cwd) || null;
}

/** 이 작업에서 바뀐 파일 = 기준 이후 커밋 + 커밋 안 한 변경(새 파일 포함) */
export function changedFiles(cwd = ROOT, env = process.env) {
  const base = baseRef(cwd, env);
  const committed = base ? git(["diff", "--name-only", base, "HEAD"], cwd) : "";
  const working = git(["status", "--porcelain", "--untracked-files=all"], cwd)
    .split("\n").filter(Boolean).map((l) => l.slice(3).split(" -> ").pop().replace(/^"|"$/g, ""));
  return [...new Set([...committed.split("\n"), ...working].filter(Boolean))].sort();
}

/** glob → 정규식 (경로는 저장소 루트 기준, ** · * · ? 지원) */
export function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      if (glob[i + 2] === "/") { re += "(?:.*/)?"; i += 2; } else { re += ".*"; i += 1; }
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  if (glob.endsWith("/")) re += ".*";
  return new RegExp(`^${re}$`);
}

export const matchesAny = (file, globs) => globs.some((g) => globToRegExp(g).test(file));

/** 줄 목록 파일(# 주석 · 빈 줄 무시) */
export function readList(path) {
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
}

/** 브랜치 이름의 4자리 번호 → .agents/specs/NNNN-이름 폴더 */
/**
 * 지금 작업 브랜치 이름 — CI(pull_request)는 PR 을 main 에 합친 떨어진 HEAD 라 "HEAD" 가 나옴
 * → GitHub 가 주는 PR 브랜치 이름(GITHUB_HEAD_REF)을 먼저 씀 (작업 0102)
 *   전에는 CI 에서 작업 번호를 못 찾아 Full 판정 · 작업 기록 · 범위 검사가 모두 건너뛰어졌음
 */
export function branchName(cwd = ROOT, env = process.env) {
  return env.GITHUB_HEAD_REF || git(["rev-parse", "--abbrev-ref", "HEAD"], cwd);
}

export function currentSpec(cwd = ROOT, env = process.env) {
  const branch = branchName(cwd, env);
  const id = /(?:^|[/-])(\d{4})(?:[/-]|$)/.exec(branch)?.[1];
  if (!id) return { branch, id: null, dir: null };
  const specs = join(cwd, ".agents/specs");
  const name = existsSync(specs) ? readdirSync(specs).find((d) => d.startsWith(`${id}-`)) : undefined;
  return { branch, id, dir: name ? join(".agents/specs", name) : null };
}

/** plan.md 의 "## 제목" 아래 불릿을 읽는다 (주석 · 빈 불릿 제외, 백틱 제거) */
export function planSection(text, title) {
  const lines = text.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  const start = lines.findIndex((l) => l.trim().startsWith("## ") && l.includes(title));
  if (start < 0) return [];
  const out = [];
  for (const l of lines.slice(start + 1)) {
    if (l.startsWith("## ")) break;
    const m = /^\s*[-*]\s+(.+)$/.exec(l);
    if (m && m[1].trim() && !/^\[[ x]\]/.test(m[1].trim())) out.push(m[1].trim().replace(/`/g, ""));
  }
  return out;
}

export const isTestFile = (f) => /(\.|_)(test|spec)\.[cm]?[jt]sx?$|(^|\/)(__tests__|tests?)\//.test(f);
