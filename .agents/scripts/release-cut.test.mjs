// release-cut 단위 테스트 (작업 0499 6단계 · 테스트 먼저 — release-cut.mjs 구현 전에는 FAIL 이 정상)
//
// [계약] release-cut.mjs (builder 가 만듦 · 이름 · 반환 모양을 바꾸려면 이 테스트 머리부터 고친다)
//   export function releaseBranch(date, existing)
//     date "2026-12-07" · existing 이미 있는 브랜치 이름 배열(로컬 · origin/ 뗀 이름)
//     → "release/20261207" · 있으면 "release/20261207-2" · 또 있으면 "-3"
//     날짜는 붙여 쓴 8자리 — "2026-12-07" 처럼 쓰면 currentSpec 이 앞의 2026 을 작업 번호로 읽음 (모든 날짜에서 currentSpec id 가 null 이어야 함)
//   export function prTitle(date, n)  → "운영 반영 2026-12-07 (1): "   (n 은 그날 몇 번째 · 이름 접미사 -2 가 (2))
//   export function prBody()          → "## 바뀐 화면" · "## 버전 등급" 칸이 있는 본문 틀 (내부 절차 · cherry-pick · develop-e2e 같은 말은 없음)
//   export function planRelease({ date, existing }) → { branch, n, title, body, commands, notes }
//     commands : 사람이 실행할 명령 줄 배열 — origin/develop 을 통째로 반영 브랜치로 (cherry-pick 없음) · push · gh pr create --base main
//     notes    : 확인 줄 — develop 최신 gate 와 develop-e2e 결과를 확인하라는 줄
//   CLI: node .agents/scripts/release-cut.mjs [--dry] [--today YYYY-MM-DD]
//     기본 : origin/develop 가리키는 곳에서 로컬 브랜치를 만들고(원격 push 는 안 함) 계획(브랜치 · 제목 틀 · 본문 틀 · 명령 · 확인 줄)을 출력
//     --dry: 아무것도 만들지 않고 같은 계획만 출력 · origin/develop 이 없으면 종료 코드 1 + 이유 줄
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { currentSpec } from "./lib.mjs";
import * as rc from "./release-cut.mjs";

const SCRIPT = new URL("./release-cut.mjs", import.meta.url).pathname;

test("releaseBranch: 첫 이름은 접미사 없음 · 있으면 -2 · -3", () => {
  assert.equal(rc.releaseBranch("2026-12-07", []), "release/20261207");
  assert.equal(rc.releaseBranch("2026-12-07", ["release/20261207"]), "release/20261207-2");
  assert.equal(rc.releaseBranch("2026-12-07", ["release/20261207", "release/20261207-2"]), "release/20261207-3");
  assert.equal(rc.releaseBranch("2026-12-07", ["release/20261206", "develop"]), "release/20261207", "다른 날 · 다른 브랜치는 무관");
});

test("releaseBranch: 어느 날짜 · 어느 접미사여도 currentSpec 이 작업 번호로 읽지 않음", () => {
  for (const date of ["2026-12-07", "2027-01-01", "2026-10-10", "2026-12-31", "2030-02-03", "2026-11-23"]) {
    const names = [];
    for (let i = 0; i < 4; i++) {
      const b = rc.releaseBranch(date, names);
      names.push(b);
      assert.equal(currentSpec(process.cwd(), { GITHUB_HEAD_REF: b }).id, null, `${b} 가 작업 번호로 읽힘`);
      assert.match(b, /^release\//);
    }
    assert.equal(new Set(names).size, 4, "서로 다른 이름");
  }
});

test("prTitle: 운영 반영 날짜 (n): — 뒤는 사람이 채움", () => {
  assert.equal(rc.prTitle("2026-12-07", 1), "운영 반영 2026-12-07 (1): ");
  assert.equal(rc.prTitle("2026-12-07", 3), "운영 반영 2026-12-07 (3): ");
});

test("prBody: 바뀐 화면 · 버전 등급 칸 · 절차 문장 없음", () => {
  const b = rc.prBody();
  assert.match(b, /^## 바뀐 화면/m);
  assert.match(b, /^## 버전 등급/m);
  assert.doesNotMatch(b, /cherry-pick|develop-e2e|팀은|머지해/);
  assert.doesNotMatch(b, /[—–]/, "긴 줄표 금지");
});

test("planRelease: 브랜치 · 번호 · 제목 · 명령(통째 · cherry-pick 없음) · 확인 줄", () => {
  const p = rc.planRelease({ date: "2026-12-07", existing: ["release/20261207"] });
  assert.equal(p.branch, "release/20261207-2");
  assert.equal(p.n, 2);
  assert.equal(p.title, "운영 반영 2026-12-07 (2): ");
  assert.equal(p.body, rc.prBody());
  const cmds = p.commands.join("\n");
  assert.match(cmds, /origin\/develop/);
  assert.match(cmds, /release\/20261207-2/);
  assert.match(cmds, /gh pr create[^\n]*--base main/);
  assert.doesNotMatch(cmds, /cherry-pick/);
  assert.match(p.notes.join("\n"), /develop-e2e/);
  assert.match(p.notes.join("\n"), /gate/);
});

function repo({ remoteDevelop = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), "hav-rc-"));
  const g = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8" }).stdout.trim();
  g("init", "-q", "-b", "main");
  g("config", "user.email", "t@t");
  g("config", "user.name", "t");
  writeFileSync(join(root, "a"), "a");
  g("add", "-A");
  g("commit", "-q", "-m", "a");
  writeFileSync(join(root, "b"), "b");
  g("add", "-A");
  g("commit", "-q", "-m", "b");
  const dev = g("rev-parse", "HEAD");
  if (remoteDevelop) g("update-ref", "refs/remotes/origin/develop", dev);
  return { root, g, dev, done: () => rmSync(root, { recursive: true, force: true }) };
}
const run = (r, ...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: r.root, encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: r.root } });
const branches = (r) => r.g("branch", "--list", "release/*");

test("CLI --dry: 아무것도 만들지 않고 계획만 출력", () => {
  const r = repo();
  try {
    const before = r.g("for-each-ref", "--format=%(refname)");
    const out = run(r, "--dry", "--today", "2026-12-07");
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /release\/20261207/);
    assert.match(out.stdout, /운영 반영 2026-12-07 \(1\): /);
    assert.match(out.stdout, /## 바뀐 화면/);
    assert.equal(r.g("for-each-ref", "--format=%(refname)"), before, "브랜치 · 참조가 늘면 안 됨");
    assert.equal(branches(r), "");
  } finally {
    r.done();
  }
});

test("CLI 기본: origin/develop 에서 로컬 브랜치를 만들고 · 같은 날 두 번째는 -2 · push 는 안 함", () => {
  const r = repo();
  try {
    const first = run(r, "--today", "2026-12-07");
    assert.equal(first.status, 0, first.stderr);
    assert.equal(r.g("rev-parse", "release/20261207"), r.dev, "origin/develop 통째");
    assert.equal(r.g("rev-parse", "--abbrev-ref", "HEAD"), "main", "작업 중이던 브랜치를 바꾸지 않음");
    const second = run(r, "--today", "2026-12-07");
    assert.equal(second.status, 0, second.stderr);
    assert.equal(r.g("rev-parse", "release/20261207-2"), r.dev);
    assert.match(second.stdout, /\(2\): /);
    assert.equal(r.g("remote"), "", "원격이 없으니 push 를 시도했다면 실패했을 것 · 명령만 출력");
  } finally {
    r.done();
  }
});

test("CLI: origin/develop 이 없으면 아무것도 안 만들고 종료 코드 1 + 이유", () => {
  const r = repo({ remoteDevelop: false });
  try {
    for (const args of [["--dry"], []]) {
      const out = run(r, ...args, "--today", "2026-12-07");
      assert.equal(out.status, 1, `${out.stdout}${out.stderr}`);
      assert.match(`${out.stdout}${out.stderr}`, /origin\/develop/);
    }
    assert.equal(branches(r), "");
  } finally {
    r.done();
  }
});

test("package.json 에 release:cut 스크립트", async () => {
  const { readFileSync } = await import("node:fs");
  const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
  assert.match(pkg.scripts?.["release:cut"] ?? "", /release-cut\.mjs/);
});
