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

/** pulls 목록을 최근 고친 순으로 쪽마다 — 검색 API 는 1000건까지라 쓰지 않음 · 머지한 PR 은 updated_at 이 merged_at 이후이므로 since 보다 이른 곳에서 멈춤 */
function mergedTaskPrs(gh, repo, since) {
  const found = [];
  for (let page = 1; ; page += 1) {
    const rows = gh(["api", "-X", "GET", `repos/${repo}/pulls`, "-f", "state=closed", "-f", "base=develop", "-f", "sort=updated", "-f", "direction=desc", "-f", "per_page=100", "-f", `page=${page}`]);
    for (const row of rows) if (row.merged_at?.slice(0, 10) >= since && isTaskPr(row.title)) found.push({ number: row.number, title: row.title, mergedAt: row.merged_at });
    if (rows.length < 100 || rows.at(-1).updated_at.slice(0, 10) < since) return found;
  }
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
  // 원격 주소가 옛 저장소 이름일 수 있어 실제 이름을 받아 씀
  const repo = kept ? cache.repo : gh(["repo", "view", "--json", "nameWithOwner"]).nameWithOwner;
  const prs = kept ? cache.prs : mergedTaskPrs(gh, repo, SINCE);
  const recorded = new Set(cache?.recorded);

  // 댓글이 여러 쪽이면 --slurp 로 [쪽, 쪽, …]
  const pages = (args) => gh(["api", "--paginate", "--slurp", ...args]);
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
