// 작업 0562 — 토큰 댓글이 빠진 작업 PR 이 있으면 커밋 막기 · node --test .agents/scripts/token-record-check.test.mjs
// 약속(순수): isTaskPr(제목) · hasRecord(댓글 글 목록) · missingPrs(prs, { 번호: 댓글 글 목록 }, since) → 번호 목록
//             message(번호 목록) → 알림 글 · fresh({ checkedAt: ISO 글 }, now: Date) → 보관한 결과가 10분 안이면 참
// 약속(실행): 빠지면 exit 1 · gh 실패 · 없음이면 경고 뒤 exit 0
//   가짜 gh: repo view → { nameWithOwner } · api …/pulls 는 page=N 마다 PR 배열 하나 · api …/comments 는 --paginate --slurp 모양(쪽 배열)
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { fresh, hasRecord, isTaskPr, message, missingPrs } from "./token-record-check.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SCRIPTS = fileURLToPath(new URL("./", import.meta.url));
const SINCE = "2026-12-14";
const RECORD = "자리별 토큰 (15:48Z ~ 15:58Z)\n\n- lead: 합계 4,120,878";
const pr = (number, title, mergedAt = "2026-12-14T03:00:00Z") => ({ number, title, mergedAt });
/** 목록 한 쪽(100건)을 채움 — 작업 PR 이 아니라 검사 대상이 아님 */
const full = (prs, mergedAt = "2026-12-14T02:00:00Z") => [...prs, ...Array.from({ length: 100 - prs.length }, (_, i) => pr(5000 + i, "Bump x", mergedAt))];

test("대상 — '작업 NNNN' 으로 시작하는 제목만", () => {
  for (const title of ["작업 0562: 토큰 기록", "작업 0560: 패치(버그): 요약"]) assert.equal(isTaskPr(title), true, title);
  for (const title of ["운영 반영 2026-12-14 (1): 내용", "운영 v1.12.2", "Bump next", "되돌림: 작업 0560: x", "작업 56: 번호 모양 아님"]) assert.equal(isTaskPr(title), false, title);
});

test("기록 — '자리별 토큰' 댓글이 하나라도 있으면 인정 ('팀 자리 작업 없음' 포함)", () => {
  assert.equal(hasRecord(["리뷰 반영", RECORD]), true);
  assert.equal(hasRecord(["자리별 토큰: 팀 자리 작업 없음"]), true);
  assert.equal(hasRecord(["리뷰 반영", "토큰 기록 예정"]), false);
  assert.equal(hasRecord([]), false);
});

test("빠진 목록 — 12-14 부터 머지한 작업 PR 중 기록 없는 번호만", () => {
  const prs = [pr(901, "작업 0901: 기록 없음"), pr(902, "작업 0902: 기록 있음"), pr(903, "작업 0903: 12-13 머지", "2026-12-13T10:00:00Z"), pr(904, "운영 반영 2026-12-14 (1): x"), pr(905, "작업 0905: 댓글 자체가 없음")];
  const comments = { 901: ["리뷰 반영"], 902: [RECORD], 903: [], 904: [] };
  assert.deepEqual([...missingPrs(prs, comments, SINCE)].sort(), [901, 905]);
  assert.deepEqual(missingPrs([pr(902, "작업 0902: x")], comments, SINCE), []);
});

test("알림 — 빠진 번호 모두 · hav-pr-tokens 로 채우라는 한 줄", () => {
  const text = message([901, 905]);
  assert.match(text, /901/);
  assert.match(text, /905/);
  assert.ok(text.split("\n").some((line) => line.includes("hav-pr-tokens")), text);
});

test("보관 — 확인한 지 10분 안이면 다시 안 물음", () => {
  const now = new Date("2026-12-14T08:00:00Z");
  const at = (minutes) => ({ checkedAt: new Date(now.getTime() - minutes * 60_000).toISOString() });
  assert.equal(fresh(at(0), now), true);
  assert.equal(fresh(at(9), now), true);
  assert.equal(fresh(at(11), now), false);
  for (const empty of [null, undefined, {}]) assert.equal(fresh(empty, now), false);
});

// 가짜 gh — 부른 인자를 GH_LOG 에 남기고 인자 모양에 맞는 파일을 냄
const FAKE_GH = [
  '#!/bin/sh',
  'echo "$*" >> "$GH_LOG"',
  '[ "$GH_FAIL" = 1 ] && exit 1',
  'page=1',
  'for a in "$@"; do',
  '  case "$a" in',
  '    page=*) page=${a#page=} ;;',
  '    *[?\\&]page=*) page=${a##*[?\\&]page=}; page=${page%%\\&*} ;;',
  '  esac',
  'done',
  'case "$*" in',
  '  "repo view"*) /bin/cat "$GH_DIR/repo.json" ;;',
  '  */comments*) /bin/cat "$GH_DIR/comments.json" ;;',
  '  */pulls*) if [ -f "$GH_DIR/pulls-$page.json" ]; then /bin/cat "$GH_DIR/pulls-$page.json"; else echo "[]"; fi ;;',
  '  *) exit 1 ;;',
  'esac',
].join("\n") + "\n";

// 실행 부분 — 스크립트를 저장소 안 .tmp 의 임시 저장소에 복사해 돌림 (진짜 gh · 진짜 보관 파일을 건드리지 않음)
function sandbox(t, { prs = [], morePrs = [], comments = [], moreComments = [], gh = true } = {}) {
  mkdirSync(join(ROOT, ".tmp"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".tmp", "token-record-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, ".agents", "scripts"), { recursive: true });
  for (const f of readdirSync(SCRIPTS)) if (f.endsWith(".mjs") && !f.endsWith(".test.mjs")) copyFileSync(join(SCRIPTS, f), join(dir, ".agents", "scripts", f));
  const bin = join(dir, "bin");
  mkdirSync(bin);
  const git = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  symlinkSync(git, join(bin, "git"));
  const log = join(dir, "gh.log");
  // 닫힌 PR 목록(updated 최신 순) 모양 — 머지 안 하고 닫은 PR 은 merged_at 이 null
  const item = ({ number, title, mergedAt, updatedAt }) => ({ number, title, merged_at: mergedAt, updated_at: updatedAt ?? mergedAt });
  writeFileSync(join(dir, "repo.json"), JSON.stringify({ nameWithOwner: "o/r" }));
  [prs, morePrs].forEach((page, i) => writeFileSync(join(dir, `pulls-${i + 1}.json`), JSON.stringify(page.map(item))));
  const setComments = (bodies, more = []) => writeFileSync(join(dir, "comments.json"), JSON.stringify([bodies, more].map((page) => page.map((body) => ({ body })))));
  setComments(comments, moreComments);
  if (gh) {
    writeFileSync(join(bin, "gh"), FAKE_GH);
    chmodSync(join(bin, "gh"), 0o755);
  }
  // PATH 는 위 bin 하나 — CI 러너의 /usr/bin/gh 가 불리지 않게 · 훅이 넘기는 GIT_* 는 뺌
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))), PATH: bin, CLAUDE_PROJECT_DIR: dir, GH_LOG: log, GH_DIR: dir };
  execFileSync(git, ["init", "-q"], { cwd: dir, env });
  const run = (extra = {}) => spawnSync(process.execPath, [join(dir, ".agents", "scripts", "token-record-check.mjs")], { cwd: dir, env: { ...env, ...extra }, encoding: "utf8" });
  const calls = () => (existsSync(log) ? readFileSync(log, "utf8") : "");
  return { run, calls, setComments };
}
const out = (r) => `${r.stdout}${r.stderr}`;

test("실행 — 빠진 PR 이 있으면 exit 1 · 번호와 채우는 방법", (t) => {
  const { run } = sandbox(t, { prs: [pr(901, "작업 0901: x")], comments: ["리뷰 반영"] });
  const r = run();
  assert.equal(r.status, 1, out(r));
  assert.match(out(r), /901/);
  assert.match(out(r), /hav-pr-tokens/);
});

test("실행 — 기록이 있으면 통과 · 10분 안 두 번째는 gh 를 부르지 않음", (t) => {
  const { run, calls } = sandbox(t, { prs: [pr(902, "작업 0902: x")], comments: [RECORD] });
  const first = run();
  assert.equal(first.status, 0, out(first));
  const before = calls();
  assert.notEqual(before, "", "첫 번째는 gh 로 확인");
  const second = run();
  assert.equal(second.status, 0, out(second));
  assert.equal(calls(), before);
});

test("실행 — 목록 둘째 쪽의 누락도 잡음 (닫힌 PR · updated 최신 순)", (t) => {
  const { run, calls } = sandbox(t, { prs: full([pr(904, "운영 반영 2026-12-14 (1): x")]), morePrs: [pr(901, "작업 0901: x")] });
  const r = run();
  assert.equal(r.status, 1, out(r));
  assert.match(out(r), /901/);
  for (const part of [/state=closed/, /sort=updated/, /base=develop/]) assert.match(calls(), part);
});

test("실행 — 마지막 updated_at 이 12-14 이전인 쪽에서 멈춤", (t) => {
  const { run, calls } = sandbox(t, { prs: full([], "2026-12-13T10:00:00Z"), morePrs: [pr(901, "작업 0901: x")] });
  const r = run();
  assert.equal(r.status, 0, out(r));
  assert.match(calls(), /pulls/);
  assert.doesNotMatch(calls(), /(^|[^_])page=2/m);
});

test("실행 — 머지하지 않고 닫은 작업 PR 은 대상이 아님", (t) => {
  const { run } = sandbox(t, { prs: [{ ...pr(906, "작업 0906: 닫음", null), updatedAt: "2026-12-14T03:00:00Z" }] });
  const r = run();
  assert.equal(r.status, 0, out(r));
  assert.doesNotMatch(out(r), /906/);
});

test("실행 — 댓글 둘째 쪽의 기록도 인정", (t) => {
  const { run } = sandbox(t, { prs: [pr(902, "작업 0902: x")], comments: ["리뷰 반영"], moreComments: [RECORD] });
  const r = run();
  assert.equal(r.status, 0, out(r));
});

test("실행 — 빠졌던 PR 은 10분 안에도 다시 확인 · 댓글을 남기면 바로 통과", (t) => {
  const { run, setComments } = sandbox(t, { prs: [pr(901, "작업 0901: x")] });
  assert.equal(run().status, 1);
  setComments([RECORD]);
  const r = run();
  assert.equal(r.status, 0, out(r));
});

test("실행 — gh 가 실패하면 경고만 하고 통과", (t) => {
  const { run } = sandbox(t, { prs: [pr(901, "작업 0901: x")] });
  const r = run({ GH_FAIL: "1" });
  assert.equal(r.status, 0, out(r));
  assert.notEqual(out(r).trim(), "", "경고 줄");
});

test("실행 — gh 가 없으면 경고만 하고 통과", (t) => {
  const { run } = sandbox(t, { gh: false });
  const r = run();
  assert.equal(r.status, 0, out(r));
  assert.notEqual(out(r).trim(), "", "경고 줄");
});

// main 의 훅은 main 판 그대로(.husky/ 는 develop 전용 · 작업 0564) → main 대상 · main · 반영(release/) 실행에서만 건너뜀
const isMainRun = (env, branch) => env.GITHUB_BASE_REF === "main" || env.GITHUB_REF_NAME === "main" || branch === "main" || branch.startsWith("release/");
const currentBranch = spawnSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: ROOT, encoding: "utf8" }).stdout?.trim() ?? "";
const onMain = isMainRun(process.env, currentBranch) ? ".husky/ 는 develop 전용 (main · 반영 실행)" : false;

test("main · 반영 실행 판별 — 그 밖에는 훅 줄을 늘 확인", () => {
  assert.equal(isMainRun({ GITHUB_BASE_REF: "main" }, "HEAD"), true, "main 대상 PR");
  assert.equal(isMainRun({ GITHUB_REF_NAME: "main" }, "HEAD"), true, "main 푸시");
  assert.equal(isMainRun({}, "main"), true);
  assert.equal(isMainRun({}, "release/2026-12-14"), true);
  for (const branch of ["develop", "task/0564-devonly-husky", "HEAD", "", "maintenance", "task/release/x"]) assert.equal(isMainRun({}, branch), false, branch);
  assert.equal(isMainRun({ GITHUB_BASE_REF: "develop", GITHUB_REF_NAME: "792/merge" }, "HEAD"), false, "develop 대상 PR");
  assert.equal(isMainRun({ GITHUB_BASE_REF: "", GITHUB_REF_NAME: "develop" }, "develop"), false, "develop 푸시");
});

test("커밋 전 훅이 검사를 부르고 실패하면 커밋을 막음", { skip: onMain }, () => {
  assert.match(readFileSync(join(ROOT, ".husky/pre-commit"), "utf8"), /^node \.agents\/scripts\/token-record-check\.mjs \|\| exit 1$/m);
});
