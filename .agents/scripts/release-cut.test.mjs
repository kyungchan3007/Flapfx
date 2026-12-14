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
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0499 9단계 — develop 전용 경로 빼기 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   [계약] release-cut.mjs
//     export const DEV_ONLY_PATHS  : 문자열 배열 · 폴더는 끝에 "/" · 파일은 저장소 맨 위 경로 그대로 (rigs/ · .claude/ · HANDOFF.md · AGENTS.md · CLAUDE.md · .agents/specs/ · .agents/orchestration/ · docs/ · storybook/ · .husky/ 포함)
//     export function isDevOnly(path)               : 폴더는 앞부분 일치(경계까지) · 파일은 정확히 같을 때
//     export function stripPlan({ developFiles, mainFiles }) → { remove, restore }  (이름순 · 중복 없음)
//       remove  = develop 에만 있는 develop 전용 파일 (main 에 없음 → release 에서 지움)
//       restore = main 에 있는 develop 전용 파일 (develop 에 없어도 · release 를 main 판으로 되돌림)
//       develop 전용이 아닌 파일은 어느 쪽에도 없음
//     export function releaseFiles({ developFiles, mainFiles }) → release 의 파일 목록 = (develop − remove) ∪ restore (이름순)
//     CLI : 빼는 일이 있으면 release 브랜치에 커밋 하나 "운영 반영: develop 전용 경로 빼기" (작업 폴더 · 현재 브랜치 · 작업 트리는 안 건드림) · 빼는 일이 없으면 커밋 없음 · --dry 는 아무것도 안 만들고 빼는 경로를 출력
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync as readF } from "node:fs";

test("DEV_ONLY_PATHS: 정해 둔 develop 전용 경로 · 폴더는 / 로 끝남 · 파일은 / 없음", () => {
  assert.ok(Array.isArray(rc.DEV_ONLY_PATHS) && rc.DEV_ONLY_PATHS.length >= 9);
  for (const want of ["rigs/", ".claude/", "HANDOFF.md", "AGENTS.md", "CLAUDE.md", ".agents/specs/", ".agents/orchestration/", "docs/", "storybook/", ".husky/"]) assert.ok(rc.DEV_ONLY_PATHS.includes(want), `${want} 빠짐`);
  for (const p of rc.DEV_ONLY_PATHS) {
    assert.ok(!p.startsWith("/") && !p.includes("//"), p);
    if (!/\.[a-z]+$/i.test(p)) assert.ok(p.endsWith("/"), `폴더는 / 로 끝나야 함: ${p}`);
  }
  for (const code of ["apps/", "packages/", ".agents/scripts/", ".github/"]) assert.ok(!rc.DEV_ONLY_PATHS.some((p) => code.startsWith(p) || p.startsWith(code)), `운영 코드가 빼는 목록에 있음: ${code}`);
});

test("isDevOnly: 폴더 안 · 맨 위 파일은 참 · 운영 코드 · 비슷한 이름은 거짓", () => {
  for (const f of ["rigs/hav/rig.template.yaml", ".claude/settings.json", "HANDOFF.md", "AGENTS.md", "CLAUDE.md", ".agents/specs/0499-x/prd.md", ".agents/orchestration/team.md", "docs/architecture.md", "docs/domain/x.md", "storybook/package.json"]) assert.equal(rc.isDevOnly(f), true, f);
  for (const f of ["apps/web/src/app/page.tsx", "apps/api/src/index.ts", "packages/ui/src/a.tsx", ".agents/scripts/e2e-select.mjs", ".agents/checks.sh", ".github/workflows/checks.yml", "package.json", "README.md", "apps/web/AGENTS.md", "docsx/a.md", "xdocs/a.md", "rigsx/a.yaml", ".agentsx/specs/a.md", "storybooks/a.ts", ".agents/specs", "docs"]) assert.equal(rc.isDevOnly(f), false, f);
});

const DEV = ["AGENTS.md", "docs/new.md", "docs/both.md", ".agents/specs/0499-x/prd.md", ".agents/scripts/x.mjs", "apps/web/src/app/page.tsx", "apps/web/src/new.ts", "rigs/a.yaml"];
const MAIN = ["AGENTS.md", "docs/both.md", "docs/old.md", "apps/web/src/app/page.tsx", "apps/web/src/gone.ts", ".agents/scripts/x.mjs"];

test("stripPlan: develop 에만 있는 develop 전용은 remove · main 에 있는 것은 restore (develop 에 없어도) · 운영 코드는 어느 쪽도 아님", () => {
  const p = rc.stripPlan({ developFiles: DEV, mainFiles: MAIN });
  assert.deepEqual(p.remove, [".agents/specs/0499-x/prd.md", "docs/new.md", "rigs/a.yaml"]);
  assert.deepEqual(p.restore, ["AGENTS.md", "docs/both.md", "docs/old.md"]);
  assert.deepEqual(Object.keys(p).sort(), ["remove", "restore"]);
});

test("stripPlan: 입력 순서 · 중복에 흔들리지 않음 · 입력을 바꾸지 않음", () => {
  const dev = [...DEV, ...DEV].reverse();
  const before = JSON.stringify(dev);
  const p = rc.stripPlan({ developFiles: dev, mainFiles: [...MAIN].reverse() });
  assert.deepEqual(p, rc.stripPlan({ developFiles: DEV, mainFiles: MAIN }));
  assert.equal(JSON.stringify(dev), before);
});

test("stripPlan: develop 전용이 하나도 없으면 빈 계획", () => {
  assert.deepEqual(rc.stripPlan({ developFiles: ["apps/a.ts"], mainFiles: ["apps/a.ts", "apps/b.ts"] }), { remove: [], restore: [] });
  assert.deepEqual(rc.stripPlan({ developFiles: [], mainFiles: [] }), { remove: [], restore: [] });
});

test("releaseFiles: 빼는 경로가 release 에 없음 · main 에 있던 develop 전용은 main 판으로 있음 · 운영 코드는 develop 판 그대로", () => {
  const files = rc.releaseFiles({ developFiles: DEV, mainFiles: MAIN });
  for (const gone of ["docs/new.md", ".agents/specs/0499-x/prd.md", "rigs/a.yaml"]) assert.ok(!files.includes(gone), `${gone} 가 release 에 있음`);
  for (const kept of ["AGENTS.md", "docs/both.md", "docs/old.md"]) assert.ok(files.includes(kept), `${kept} (main 판) 가 release 에 없음`);
  for (const code of ["apps/web/src/app/page.tsx", "apps/web/src/new.ts", ".agents/scripts/x.mjs"]) assert.ok(files.includes(code), `운영 코드 ${code} 가 없음`);
  assert.ok(!files.includes("apps/web/src/gone.ts"), "develop 에서 지운 운영 코드는 release 에도 없음 (main 판으로 되돌리지 않음)");
  assert.deepEqual(files, [...new Set(files)].sort(), "이름순 · 중복 없음");
  const p = rc.stripPlan({ developFiles: DEV, mainFiles: MAIN });
  assert.deepEqual(files, [...new Set([...DEV.filter((f) => !p.remove.includes(f)), ...p.restore])].sort(), "(develop − remove) ∪ restore");
});

test("releaseFiles: 빼는 경로 중 release 에 남는 것은 모두 main 에도 있는 것뿐", () => {
  const files = rc.releaseFiles({ developFiles: DEV, mainFiles: MAIN });
  for (const f of files.filter(rc.isDevOnly)) assert.ok(MAIN.includes(f), `${f}: main 에 없는데 release 에 있음`);
});

// 작업 0564 — 커밋 훅(.husky/)은 develop 전용 · main 에 있는 훅은 지우지 않고 main 판으로
test("커밋 훅 .husky/: develop 전용 · main 에 있으면 main 판 · develop 에만 있는 훅은 빠짐", () => {
  assert.ok(rc.DEV_ONLY_PATHS.includes(".husky/"), ".husky/ 빠짐");
  assert.equal(rc.isDevOnly(".husky/pre-commit"), true);
  for (const f of [".huskyx/pre-commit", "apps/web/.husky/pre-commit"]) assert.equal(rc.isDevOnly(f), false, f);
  const developFiles = [".husky/pre-commit", ".husky/new-hook", ".agents/scripts/token-record-check.mjs"];
  const mainFiles = [".husky/pre-commit"];
  assert.deepEqual(rc.stripPlan({ developFiles, mainFiles }), { remove: [".husky/new-hook"], restore: [".husky/pre-commit"] });
  assert.deepEqual(rc.releaseFiles({ developFiles, mainFiles }), [".agents/scripts/token-record-check.mjs", ".husky/pre-commit"]);
});

// 진짜 git 으로: origin/main · origin/develop 이 갈라진 저장소
function repo9() {
  const root = mkdtempSync(join(tmpdir(), "hav-rc9-"));
  const g = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8" }).stdout.trim();
  const put = (f, body) => {
    mkdirSync(join(root, f, ".."), { recursive: true });
    writeFileSync(join(root, f), body);
  };
  g("init", "-q", "-b", "main");
  g("config", "user.email", "t@t");
  g("config", "user.name", "t");
  put("AGENTS.md", "main 판");
  put("docs/old.md", "main 의 옛 문서");
  put("apps/web/src/page.tsx", "v1");
  g("add", "-A");
  g("commit", "-q", "-m", "main");
  g("update-ref", "refs/remotes/origin/main", "HEAD");
  g("checkout", "-q", "-b", "develop");
  put("AGENTS.md", "develop 판");
  g("rm", "-q", "docs/old.md");
  put("docs/new.md", "develop 새 문서");
  put(".agents/specs/0499-x/prd.md", "작업서");
  put("apps/web/src/page.tsx", "v2");
  g("add", "-A");
  g("commit", "-q", "-m", "develop");
  g("update-ref", "refs/remotes/origin/develop", "HEAD");
  g("checkout", "-q", "main");
  return { root, g, done: () => rmSync(root, { recursive: true, force: true }) };
}
const show = (r, ref, path) => spawnSync("git", ["show", `${ref}:${path}`], { cwd: r.root, encoding: "utf8" });

test("CLI: 빼기 커밋 하나 — develop 전용 새 파일은 지움 · main 에 있던 것은 main 판 · 운영 코드는 develop 판 · 현재 브랜치 · 작업 트리는 그대로", () => {
  const r = repo9();
  try {
    const out = run(r, "--today", "2026-12-07");
    assert.equal(out.status, 0, `${out.stdout}${out.stderr}`);
    const dev = r.g("rev-parse", "origin/develop");
    assert.equal(r.g("rev-list", "--count", `${dev}..release/20261207`), "1", "빼기 커밋 하나");
    assert.equal(r.g("log", "-1", "--format=%s", "release/20261207"), "운영 반영: develop 전용 경로 빼기");
    assert.equal(r.g("rev-parse", "release/20261207^"), dev, "origin/develop 위에 한 커밋");
    assert.notEqual(show(r, "release/20261207", "docs/new.md").status, 0, "develop 에만 있던 문서는 없음");
    assert.notEqual(show(r, "release/20261207", ".agents/specs/0499-x/prd.md").status, 0, "작업서는 없음");
    assert.equal(show(r, "release/20261207", "AGENTS.md").stdout, "main 판");
    assert.equal(show(r, "release/20261207", "docs/old.md").stdout, "main 의 옛 문서", "develop 에서 지워도 main 에 있던 것은 되살림");
    assert.equal(show(r, "release/20261207", "apps/web/src/page.tsx").stdout, "v2", "운영 코드는 develop 판");
    assert.equal(r.g("rev-parse", "--abbrev-ref", "HEAD"), "main");
    assert.equal(r.g("status", "--porcelain"), "", "작업 트리를 건드리지 않음");
  } finally {
    r.done();
  }
});

test("CLI: 빼는 게 없으면(develop 전용 파일이 main 과 같음) 커밋을 만들지 않음 — release 가 origin/develop 그대로", () => {
  const r = repo9();
  try {
    // develop 의 develop 전용 변경을 main 과 같게 만든 새 develop
    spawnSync("git", ["checkout", "-q", "develop"], { cwd: r.root });
    r.g("rm", "-q", "-r", "docs/new.md", ".agents/specs");
    writeFileSync(join(r.root, "AGENTS.md"), "main 판");
    mkdirSync(join(r.root, "docs"), { recursive: true });
    writeFileSync(join(r.root, "docs/old.md"), "main 의 옛 문서");
    r.g("add", "-A");
    r.g("commit", "-q", "-m", "develop 전용을 main 과 같게");
    r.g("update-ref", "refs/remotes/origin/develop", "HEAD");
    r.g("checkout", "-q", "main");
    const out = run(r, "--today", "2026-12-07");
    assert.equal(out.status, 0, `${out.stdout}${out.stderr}`);
    assert.equal(r.g("rev-parse", "release/20261207"), r.g("rev-parse", "origin/develop"), "빈 변경이면 커밋 없음");
  } finally {
    r.done();
  }
});

test("CLI --dry: 빼는 경로를 출력하고 아무것도 만들지 않음", () => {
  const r = repo9();
  try {
    const before = r.g("for-each-ref", "--format=%(refname)");
    const out = run(r, "--dry", "--today", "2026-12-07");
    assert.equal(out.status, 0, `${out.stdout}${out.stderr}`);
    assert.match(out.stdout, /docs\/new\.md/, "지울 파일이 계획에 보임");
    assert.match(out.stdout, /AGENTS\.md/, "main 판으로 되돌릴 파일이 계획에 보임");
    assert.equal(r.g("for-each-ref", "--format=%(refname)"), before);
  } finally {
    r.done();
  }
});

test("release-cut.mjs 에 cherry-pick 이 없음 · 빼는 목록은 이 파일 한 곳", () => {
  const src = readF(SCRIPT, "utf8");
  assert.doesNotMatch(src.replace(/^\s*(\/\/|\*).*$/gm, ""), /cherry-pick/);
  assert.equal((src.match(/export const DEV_ONLY_PATHS/g) ?? []).length, 1);
});
