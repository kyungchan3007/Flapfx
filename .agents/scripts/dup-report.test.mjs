// 작업 0453 R2 ~ R5 · 0489 — 중복 코드 기록 · node --test .agents/scripts/dup-report.test.mjs
// 약속(CLI): node dup-report.mjs --json <jscpd JSON> --changed <바뀐 파일 목록(줄마다 하나)> [--full] [--pr 번호]
//   env GITHUB_REPOSITORY · GITHUB_SHA → 표준 출력 = PR 댓글 글 · 중복이 없으면 "중복 코드: 없음" · 종료 0
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SCRIPT = fileURLToPath(new URL("./dup-report.mjs", import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
// main 에는 팀 문서(.agents/orchestration) · .claude 가 없음 → 그 파일을 읽는 검사는 건너뜀 (main 반영 2026-12-04 · 0427 · 스토리북 PR 4 와 같은 방식)
const missing = (p) => (existsSync(join(ROOT, p)) ? false : `${p} 없음 (main)`);
const SHA = "0123456789abcdef0123456789abcdef01234567";
const REPO = "o/r";

const side = (name, start, end) => ({ name, start, end, startLoc: { line: start }, endLoc: { line: end } });
const dup = (a, as, b, bs, lines = 12) => ({ format: "typescript", lines, tokens: 90, firstFile: side(a, as, as + lines - 1), secondFile: side(b, bs, bs + lines - 1) });
const A = "apps/web/src/features/home/a.ts";
const B = "apps/web/src/features/home/sub/b.ts";
const C = "apps/web/src/features/flights/c.ts";
const D = "apps/admin/src/features/geo/d.tsx";

function run(duplicates, changed, extra = []) {
  mkdirSync(join(ROOT, ".tmp"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".tmp", "dup-"));
  try {
    writeFileSync(join(dir, "r.json"), JSON.stringify({ duplicates, statistics: {} }));
    writeFileSync(join(dir, "changed.txt"), changed.map((f) => `${f}\n`).join(""));
    const r = spawnSync("node", [SCRIPT, "--json", join(dir, "r.json"), "--changed", join(dir, "changed.txt"), ...extra], { cwd: ROOT, encoding: "utf8", env: { ...process.env, GITHUB_REPOSITORY: REPO, GITHUB_SHA: SHA, GITHUB_SERVER_URL: "https://github.com", GH_TOKEN: "zz-token-value" } });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!(r.stdout + r.stderr).includes("zz-token-value"), "토큰이 출력에 남음");
    return r.stdout.trim();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const url = (f, s, e) => `https://github.com/${REPO}/blob/${SHA}/${f}#L${s}-L${e}`;

test("바뀐 파일이 들어간 중복만 (어느 쪽이든)", () => {
  const dups = [dup(A, 10, B, 40), dup(C, 1, D, 5)];
  for (const changed of [[A], [B]]) {
    const out = run(dups, changed);
    assert.ok(out.includes(A) && out.includes(B), out);
    assert.ok(!out.includes(C) && !out.includes(D), out);
  }
});

test("중복이 없으면 \"중복 코드: 없음\" · 출처 · 기준 (작업 0489)", () => {
  for (const out of [run([dup(A, 10, B, 40)], ["apps/web/src/features/home/other.ts"], ["--pr", "646"]), run([dup(A, 10, B, 40)], []), run([], [A])]) {
    assert.match(out, /^### 중복 코드: 없음/, out);
    assert.ok(out.includes(`https://github.com/${REPO}/commit/${SHA}`), "커밋 링크");
    assert.match(out, /10줄/);
    assert.ok(!out.includes(A), "없음 글에 파일 목록 없음");
  }
  assert.match(run([dup(A, 10, B, 40)], ["x.ts"], ["--pr", "646"]), /PR #646/);
  assert.match(run([], [], ["--full"]), /^### 지금 있는 중복 코드: 없음/);
});

test("같은 중복도 PR 마다 다시 적음 (이슈 기준 거르기 없음 · 작업 0489)", () => {
  const out = run([dup(A, 10, B, 40)], [A], ["--seen", "x.json"]);
  assert.match(out, /^### 중복 코드 후보: 1건/);
});

test("글 모양: 커밋 · PR 링크 · 줄 링크 · 줄 수 · 체크박스 · 한국어 명사형", () => {
  const out = run([dup(A, 10, B, 40, 14)], [A], ["--pr", "571"]);
  assert.ok(out.includes(`https://github.com/${REPO}/commit/${SHA}`), "커밋 링크");
  assert.match(out, new RegExp(`https://github\\.com/${REPO}/pull/571|#571`), "PR 링크");
  assert.ok(out.includes(url(A, 10, 23)), "A 줄 링크");
  assert.ok(out.includes(url(B, 40, 53)), "B 줄 링크");
  assert.match(out, /14\s*줄/);
  assert.match(out, /- \[ \] .*공통으로 뺌/);
  assert.match(out, /- \[ \] .*그대로 둠/);
  assert.doesNotMatch(out, /니다|해요|세요|—/);
});

test("공통 후보 위치: 운영 + 어드민 → packages · 같은 기능 → 그 기능 공통 · 한 앱의 다른 기능 → src/shared", () => {
  const where = (a, b) => run([dup(a, 1, b, 1)], [a]).split("\n").find((l) => /후보/.test(l) && !l.startsWith("#")) ?? "";
  assert.match(where(A, D), /packages/);
  assert.match(where(A, B), /features\/home/);
  assert.match(where(A, C), /apps\/web\/src\/shared/);
});

test("전체 요약: 바뀐 파일과 상관없이 · 큰 것부터 · 많으면 상위만 + 전체 개수", () => {
  const f = (i) => `apps/web/src/features/x/f${i}.ts`;
  const many = Array.from({ length: 137 }, (_, i) => dup(f(i), 1, f(i + 1000), 1, 11 + i));
  const out = run(many, [], ["--full"]);
  assert.match(out, /137/);
  assert.ok(out.indexOf(`${f(136)}`) >= 0 && out.indexOf(f(136)) < out.indexOf(f(135)), "큰 것이 먼저");
  assert.ok(!out.includes(`${f(0)}#`), "가장 작은 것까지 모두 올림");
  assert.ok(out.length < 65_000, `댓글 길이 ${out.length}`);
});

test("R1 설정: jscpd devDependency · 대상 · 제외 · 10줄 70토큰", () => {
  assert.ok(JSON.parse(read("package.json")).devDependencies?.jscpd);
  const c = JSON.parse(read(".jscpd.json"));
  assert.equal(c.minLines, 10);
  assert.equal(c.minTokens, 70);
  const ignore = (c.ignore ?? []).join(" ");
  for (const w of [/test/, /e2e/, /stories/, /fixtures/, /tokens\.css/]) assert.match(ignore, w);
});

test("R3 워크플로: push develop · 수동 실행 · 막지 않음 · 머지한 PR 에 댓글 · 이슈 만들지 않음 · 토큰 안 찍음 (0489)", () => {
  const y = read(".github/workflows/dup-report.yml");
  assert.match(y, /push:\s*\n\s*branches:\s*\[?\s*-?\s*["']?develop/);
  assert.match(y, /workflow_dispatch/);
  assert.doesNotMatch(y, /pull_request/);
  assert.match(y, /continue-on-error:\s*true/);
  assert.match(y, /commits\/\$GITHUB_SHA\/pulls/);
  assert.match(y, /gh pr comment/);
  assert.match(y, /GITHUB_STEP_SUMMARY/);
  assert.doesNotMatch(y, /gh issue (create|comment|list)/);
  assert.match(y, /pull-requests:\s*write/);
  assert.match(y, /fetch-depth:\s*(0|[2-9])/);
  assert.doesNotMatch(y, /(echo|printf)[^\n]*(GH_TOKEN|github\.token|secrets\.)|set -x/);
});

test("R5 팀 규칙 한 줄", { skip: missing(".agents/orchestration/team.md") }, () => {
  assert.match(read(".agents/orchestration/team.md"), /중복[^\n]*PR 에 댓글[^\n]*중복 코드: 없음/);
});
