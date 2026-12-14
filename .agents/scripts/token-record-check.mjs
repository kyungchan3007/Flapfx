// 커밋 전 검사 (작업 0562) — 2026-12-14 부터 develop 에 머지한 "작업 NNNN" PR 에 "자리별 토큰" 댓글이 없으면 커밋을 막음
//   gh 조회 결과(PR 목록 · 기록 확인한 번호)는 .tmp/ 에 10분 보관 · 빠진 번호는 커밋마다 다시 조회 (댓글을 남기면 바로 풀림)
//   gh 가 없거나 실패하면 경고만 하고 통과
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SINCE = "2026-12-14";
const KEEP_MS = 10 * 60_000;

export const isTaskPr = (title) => /^작업 \d{4}:/.test(title);
export const hasRecord = (bodies) => bodies.some((body) => body.includes("자리별 토큰"));

/** since(UTC 날짜)부터 머지한 작업 PR 중 기록 없는 번호 — commentsByPr: { 번호: 댓글 글 목록 } */
export function missingPrs(prs, commentsByPr, since) {
  return prs.filter((pr) => isTaskPr(pr.title) && pr.mergedAt.slice(0, 10) >= since && !hasRecord(commentsByPr[pr.number] ?? [])).map((pr) => pr.number);
}

export function message(numbers) {
  return `[토큰 기록 검사] 커밋을 막았습니다 · "자리별 토큰" 댓글이 없는 PR: ${numbers.map((n) => `#${n}`).join(" · ")}\nhav-pr-tokens 스킬로 자리별 토큰 댓글을 남긴 뒤 다시 커밋하세요.`;
}

export function fresh(cache, now) {
  const age = now.getTime() - Date.parse(cache?.checkedAt);
  return age >= 0 && age < KEEP_MS;
}

function readCache(file) {
  try {
    const cache = JSON.parse(readFileSync(file, "utf8"));
    return typeof cache.repo === "string" && Array.isArray(cache.prs) && Array.isArray(cache.recorded) ? cache : null;
  } catch {
    return null;
  }
}

function main() {
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const gh = (args) => JSON.parse(execFileSync("gh", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 10_000, maxBuffer: 16 * 1024 * 1024 }));
  const dir = join(root, ".tmp");
  const file = join(dir, "token-record-check.json");

  const now = new Date();
  const cache = readCache(file);
  const kept = fresh(cache, now);
  // 원격 주소가 옛 저장소 이름이면 검색이 빈 목록을 돌려줌 → 실제 이름을 받아 검색어에 적음
  const repo = kept ? cache.repo : gh(["repo", "view", "--json", "nameWithOwner"]).nameWithOwner;
  // 여러 쪽은 --slurp 로 [쪽, 쪽, …] · 검색은 1000건까지라 최신 순
  const pages = (args) => gh(["api", "--paginate", "--slurp", ...args]);
  const search = () => pages(["-X", "GET", "search/issues", "-f", `q=repo:${repo} is:pr is:merged base:develop merged:>=${SINCE}`, "-f", "sort=created", "-f", "order=desc", "-f", "per_page=100"]);
  const prs = kept ? cache.prs : search().flatMap((page) => page.items).map((item) => ({ number: item.number, title: item.title, mergedAt: item.pull_request.merged_at }));
  const recorded = new Set(cache?.recorded);

  const comments = {};
  for (const number of missingPrs(prs.filter((pr) => !recorded.has(pr.number)), {}, SINCE)) {
    comments[number] = pages([`repos/${repo}/issues/${number}/comments?per_page=100`]).flat().map((c) => c.body ?? "");
    if (hasRecord(comments[number])) recorded.add(number);
  }

  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify({ checkedAt: kept ? cache.checkedAt : now.toISOString(), repo, prs, recorded: [...recorded] }));

  const missing = missingPrs(prs.filter((pr) => !recorded.has(pr.number)), comments, SINCE);
  if (missing.length === 0) return;
  console.error(message(missing));
  process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.warn(`(경고) 토큰 기록을 확인하지 못해 건너뜁니다: ${String(error.message).split("\n")[0]}`);
  }
}
