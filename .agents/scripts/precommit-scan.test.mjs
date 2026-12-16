// 작업 0451 R1 · R2 · R5 · R6 — git 훅 · node --test .agents/scripts/precommit-scan.test.mjs
// 약속: scan(글, 경로) → 걸린 것 목록(없으면 []) · blockedFile(경로) → 막으면 참 · CLI: 스테이징한 내용만 검사, 걸리면 0 아님
// 가짜 값은 조각을 이어 붙여 만든다 (이 파일이 검사 · 비밀 탐지에 걸리지 않게)
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { blockedFile, lockfileOnly, scan } from "./precommit-scan.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SCRIPT = fileURLToPath(new URL("./precommit-scan.mjs", import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
// main 에는 팀 문서(.agents/orchestration) · .claude 가 없음 → 그 파일을 읽는 검사는 건너뜀 (main 반영 2026-12-04 · 0427 · 스토리북 PR 4 와 같은 방식)
const missing = (p) => (existsSync(join(ROOT, p)) ? false : `${p} 없음 (main)`);
const A = (n) => "a1B2c3D4e5".repeat(10).slice(0, n);

const SECRETS = {
  "GitHub 토큰": "gh" + "p_" + A(36),
  "GitHub 세분 토큰": "github" + "_pat_" + A(60),
  "Anthropic 키": "sk-" + "ant-api03-" + A(60),
  "긴 sk- 키": "sk" + "-" + A(48),
  "AWS 키": "AK" + "IA" + "ABCDEFGH12345678",
  "Google 키": "AI" + "za" + A(35),
  "텔레그램 봇": "123456789" + ":AA" + A(33),
  "개인 키": "-----BEGIN " + "RSA PRIVATE KEY-----",
  "JWT": "ey" + "JhbGciOiJIUzI1NiJ9." + "ey" + "JzdWIiOiIxIn0." + A(32),
};
const HOME_PATHS = ["/Us" + "ers/someone/Documents/x", "/ho" + "me/someone/project", "C:" + "\\Us" + "ers\\someone\\x"];

test("R2b 비밀값 모양은 걸림", () => {
  for (const [name, v] of Object.entries(SECRETS)) assert.ok(scan(`const k = "${v}";\n`, "src/a.ts").length > 0, name);
});

test("R2b 비슷하지만 비밀값이 아닌 글은 통과", () => {
  const text = ["task-0451-husky-hooks", "risk-based", "sk-" + "short", "ghp_ 로 시작하는 토큰", "eyJ 하나만", "12:34", "class=\"mask-image-linear-to-transparent\""].join("\n");
  assert.deepEqual(scan(text, "src/a.ts"), []);
});

test("R2b 표시 주석이 있는 줄만 예외", () => {
  const line = `const k = "${SECRETS["GitHub 토큰"]}"; // precommit-allow: 테스트용 가짜 값`;
  assert.deepEqual(scan(line, "a.test.ts"), []);
  assert.ok(scan(`${line}\nconst j = "${SECRETS["AWS 키"]}";`, "a.test.ts").length > 0);
});

test("R2c 내 PC 경로는 걸림 (줄 처음 · 따옴표 · 백틱 · 괄호 · = 뒤)", () => {
  for (const p of HOME_PATHS) for (const t of [p, `"${p}"`, `'${p}'`, `\`${p}\``, `(${p})`, `DIR=${p}`, `cd ${p}`]) assert.ok(scan(t, "docs/a.md").length > 0, t);
});

test("R2c 저장소 상대 경로 · 주소 경로는 통과", () => {
  const text = ["apps/web/src/features/home/dec-sea/sea-search.ts", "import x from './home/a/b'", "https://example.com/users/me/x", "components/Users/list/a", "~/home/x"].join("\n");
  assert.deepEqual(scan(text, "src/a.ts"), []);
});

test("R2d 막는 파일 이름", () => {
  for (const p of [".env", ".env.local", "apps/web/.env.production", ".dev.vars", "apps/api/.dev.vars", "key.pem", "certs/a.pem"]) assert.ok(blockedFile(p), p);
  for (const p of [".env.example", "apps/web/.env.example", "src/env.ts", "docs/env.md", "a.pem.md"]) assert.ok(!blockedFile(p), p);
});

const tmp = (prefix) => {
  mkdirSync(join(ROOT, ".tmp"), { recursive: true });
  return mkdtempSync(join(ROOT, ".tmp", prefix));
};
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_") && k !== "ALLOW_LOCKFILE"));

test("CLI: 스테이징한 내용만 검사 — 비밀값 · PC 경로 · .env 는 실패, 정상은 통과, 값은 출력하지 않음", () => {
  const dir = tmp("scan-");
  const git = (...a) => execFileSync("git", a, { cwd: dir, env: cleanEnv, stdio: "pipe" });
  const run = () => spawnSync("node", [SCRIPT], { cwd: dir, env: cleanEnv, encoding: "utf8" });
  const stage = (name, text) => {
    git("rm", "-rfq", "--cached", "--ignore-unmatch", ".");
    writeFileSync(join(dir, name), text);
    git("add", "-f", name);
    return run();
  };
  try {
    git("init", "-q");
    assert.equal(stage("ok.ts", "export const a = 1;\n").status, 0);
    const secret = stage("s.ts", `export const k = "${SECRETS["GitHub 토큰"]}";\n`);
    assert.notEqual(secret.status, 0);
    assert.match(secret.stdout + secret.stderr, /s\.ts/);
    assert.ok(!(secret.stdout + secret.stderr).includes(SECRETS["GitHub 토큰"]), "비밀값이 출력에 남음");
    assert.notEqual(stage("p.md", `${HOME_PATHS[0]}\n`).status, 0);
    assert.notEqual(stage(".env", "A=1\n").status, 0);
    // 작업 폴더에서 지웠어도 스테이징된 내용이 기준
    stage("s2.ts", `"${SECRETS["AWS 키"]}"\n`);
    writeFileSync(join(dir, "s2.ts"), "export {};\n");
    assert.notEqual(run().status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("0452 CLI: 평평한 hooks · 직접 쓴 색은 커밋 전에 막음", () => {
  const dir = tmp("rule-");
  const git = (...a) => execFileSync("git", a, { cwd: dir, env: cleanEnv, stdio: "pipe" });
  const stage = (name, text) => {
    git("rm", "-rfq", "--cached", "--ignore-unmatch", ".");
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), text);
    git("add", "-f", name);
    return spawnSync("node", [SCRIPT], { cwd: dir, env: cleanEnv, encoding: "utf8" });
  };
  try {
    git("init", "-q");
    for (const [name, text] of [["apps/web/src/hooks/use-a.ts", "export const a = 1;\n"], ["apps/web/src/x/a.css", ".a { color: #123456; }\n"]]) {
      const r = stage(name, text);
      assert.notEqual(r.status, 0, name);
      assert.ok((r.stdout + r.stderr).includes(name), name);
    }
    for (const [name, text] of [["apps/web/src/hooks/home/use-a.ts", "export const a = 1;\n"], ["apps/web/src/x/index.ts", "export const a = 1;\n"], ["apps/web/src/x/a.css", ".a { color: var(--a); }\n"]]) assert.equal(stage(name, text).status, 0, name);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("저장소 전체(추적 파일) 검사 0건", () => {
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter(Boolean);
  const hits = [];
  for (const f of files) {
    if (!existsSync(join(ROOT, f))) continue;
    if (blockedFile(f)) hits.push(`${f} (파일 이름)`);
    const buf = readFileSync(join(ROOT, f));
    if (buf.includes(0)) continue;
    if (scan(buf.toString("utf8"), f).length) hits.push(f);
  }
  assert.deepEqual(hits, []);
});

test("R1 설치: husky · lint-staged · prepare · 훅 파일 셋 · 보호 목록", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.ok(pkg.devDependencies?.husky && pkg.devDependencies?.["lint-staged"]);
  // core.hooksPath=.husky: husky 기본(.husky/_)은 설치 전 worktree 에서 훅이 빠짐 (sdd "계획과 달라진 점")
  assert.match(pkg.scripts.prepare, /^husky\b.*core\.hooksPath \.husky$/);
  for (const h of ["pre-commit", "commit-msg", "pre-push"]) assert.ok(existsSync(join(ROOT, ".husky", h)), h);
  assert.match(read(".agents/protected.txt"), /^\.husky\/\*\*$/m);
});

test("R1 node_modules 가 없으면 npm install 안내 한 줄 내고 실패", () => {
  const dir = tmp("nomod-");
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir, env: cleanEnv });
    for (const h of ["pre-commit", "pre-push"]) {
      copyFileSync(join(ROOT, ".husky", h), join(dir, h));
      const r = spawnSync("sh", ["-e", h], { cwd: dir, env: cleanEnv, encoding: "utf8", input: "", timeout: 30_000 });
      assert.notEqual(r.status, 0, h);
      assert.match(r.stdout + r.stderr, /npm (install|ci)/, h);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// settings.json 의 Bash PreToolUse 훅을 실제로 돌림 (기록 훅 activity 는 제외) — 어느 스크립트에 넣든 같은 테스트
const guards = () =>
  JSON.parse(read(".claude/settings.json")).hooks.PreToolUse.filter((m) => /(^|\|)Bash(\||$)/.test(m.matcher))
    .flatMap((m) => m.hooks)
    .map((h) => /\.agents\/scripts\/([\w-]+\.mjs)/.exec(h.command)?.[1])
    .filter((s) => s && s !== "activity.mjs");
const blocked = (command) =>
  guards().some((s) => spawnSync("node", [join(ROOT, ".agents/scripts", s)], { input: JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd: ROOT }), env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT }, encoding: "utf8" }).status === 2);

test("R5 Claude Code 훅이 우회를 막음", { skip: missing(".claude/settings.json") }, () => {
  for (const c of [
    'git commit --no-verify -m "작업 0451: x"',
    'git commit -n -m "작업 0451: x"',
    'git commit -anm "작업 0451: x"',
    'git commit -m "작업 0451: x" --no-verify',
    "git push --no-verify",
    "git push --no-verify origin HEAD:task/0451-husky-hooks",
    'HUSKY=0 git commit -m "작업 0451: x"',
    "HUSKY=0 git push",
    "export HUSKY=0 && git push",
    'git add a && git commit --no-verify -m "x"',
    "git -C apps/web commit --no-verify -m x",
    // 0452 R6
    "git config core.hooksPath /dev/null",
    "git config core.hookspath .x",
    "git config --local core.hooksPath .x",
    "git config --global core.hooksPath /dev/null",
    "git config --unset core.hooksPath",
    "git config unset core.hooksPath",
    "git config set core.hooksPath .x",
    "git -C apps/web config core.hooksPath .x",
    "git -c core.hooksPath=/dev/null commit -m x",
  ]) assert.ok(blocked(c), c);
});

test("R5 정상 명령은 통과", { skip: missing(".claude/settings.json") }, () => {
  for (const c of [
    'git commit -m "작업 0451: x"',
    'git commit -am "작업 0451: x"',
    'git commit -m "작업 0451: --no-verify · -n · HUSKY=0 막기"',
    "git push origin HEAD:task/0451-husky-hooks",
    "git push -n",
    "git log -n 5",
    "git config core.hooksPath",
    "git config --get core.hooksPath",
    "git config user.name x",
    'grep -rn "HUSKY=0" .agents',
    "git commit -F - <<'EOF'\n작업 0451: x\n\ngit push --no-verify 막기\nEOF",
  ]) assert.ok(!blocked(c), c);
});

test("R6 팀 규칙에 훅 안내", { skip: missing(".agents/orchestration/team.md") }, () => {
  // rigs/ 는 git 에 없음 (작업 0503) — 로컬에 있을 때만 확인
  for (const f of [".agents/orchestration/team.md", "rigs/hav/rig.template.yaml"].filter((f) => f.startsWith(".agents/") || existsSync(join(ROOT, f)))) assert.match(read(f), /pre-(commit|push)/, f);
  // README 는 "개발 명령 절이 있으면" 한 줄 — 지금 그 절이 없어 확인 대상 아님
});

// 0455 R6 · R7 — 스토리 색 값은 커밋 전에 막고, 푸시 전 검사는 storybook/ 만 바뀐 푸시를 건너뜀
test("0455 CLI: 색 값을 쓴 스토리는 커밋 전에 막음 · 토큰 스토리는 통과", () => {
  const dir = tmp("story-");
  const git = (...a) => execFileSync("git", a, { cwd: dir, env: cleanEnv, stdio: "pipe" });
  const name = "storybook/ui/stories/data/a.stories.tsx";
  const stage = (text) => {
    git("rm", "-rfq", "--cached", "--ignore-unmatch", ".");
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), text);
    git("add", "-f", name);
    return spawnSync("node", [SCRIPT], { cwd: dir, env: cleanEnv, encoding: "utf8" });
  };
  try {
    git("init", "-q");
    const bad = stage('export const A = { args: { color: "#123456" } };\n');
    assert.notEqual(bad.status, 0);
    assert.ok((bad.stdout + bad.stderr).includes(name));
    assert.equal(stage('export const A = { args: { color: "var(--hav-sun)" } };\n').status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/** 진짜 pre-push 를 임시 저장소에서 돌림 — turbo 는 불렸는지만 남기는 가짜 */
function prePush(files) {
  const dir = tmp("push-");
  const git = (...a) => execFileSync("git", a, { cwd: dir, env: cleanEnv, encoding: "utf8", stdio: "pipe" }).trim();
  const put = (f, text) => {
    mkdirSync(join(dir, f, ".."), { recursive: true });
    writeFileSync(join(dir, f), text);
  };
  try {
    git("init", "-q");
    git("config", "user.email", "t@t");
    git("config", "user.name", "t");
    git("config", "core.hooksPath", "/dev/null");
    put("a.txt", "a\n");
    git("add", "a.txt");
    git("commit", "-qm", "base");
    git("update-ref", "refs/remotes/origin/develop", "HEAD");
    for (const f of files) put(f, "x\n");
    git("add", "-A", "-f", ...files);
    git("commit", "-qm", "change");
    put("node_modules/.bin/turbo", '#!/bin/sh\necho turbo-called > turbo.log\n');
    chmodSync(join(dir, "node_modules/.bin/turbo"), 0o755);
    const r = spawnSync("sh", [join(ROOT, ".husky/pre-push")], { cwd: dir, env: cleanEnv, encoding: "utf8", input: `refs/heads/x ${git("rev-parse", "HEAD")} refs/heads/x ${"0".repeat(40)}\n` });
    return { status: r.status, ran: existsSync(join(dir, "turbo.log")), out: r.stdout + r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("0455 푸시 전: storybook/ 만(문서 포함) 바뀌면 건너뜀 · 코드가 섞이면 검사", () => {
  for (const files of [["storybook/ui/stories/a.stories.tsx", "storybook/package.json", "storybook/package-lock.json"], ["storybook/ui/.storybook/main.ts", "docs/a.md"]]) {
    const r = prePush(files);
    assert.equal(r.status, 0, r.out);
    assert.equal(r.ran, false, `${files} 인데 turbo 실행`);
  }
  for (const files of [["storybook/ui/stories/a.stories.tsx", "apps/web/src/a.ts"], ["apps/web/src/storybook/a.ts"]]) assert.equal(prePush(files).ran, true, `${files}`);
});

// 작업 0588 (#816) — 코드 모양 검사: css 도 대상 · 기준 목록에 없는 위반은 커밋 전에 막음
test("0588 CLI: 새 코드 모양 위반은 막고 파일 · 줄 · 규칙을 보임 · css 포함", () => {
  const dir = tmp("style-");
  const git = (...a) => execFileSync("git", a, { cwd: dir, env: cleanEnv, stdio: "pipe" });
  const stage = (name, text) => {
    git("rm", "-rfq", "--cached", "--ignore-unmatch", ".");
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), text);
    git("add", "-f", name);
    const r = spawnSync("node", [SCRIPT], { cwd: dir, env: cleanEnv, encoding: "utf8" });
    return { status: r.status, out: r.stdout + r.stderr };
  };
  try {
    git("init", "-q");
    for (const [name, text, rule] of [
      ["apps/web/src/x/w.css", "\n@media (min-width: 700px) { .a { display: none; } }\n", "media-width"],
      ["apps/web/src/x/m.css", "\n@media (prefers-reduced-motion: reduce) { .a { animation: none; } }\n", "reduced-motion"],
      ["apps/web/src/x/l.ts", `\n// ${"a".repeat(300)}\n`, "line"],
      ["apps/web/src/x/t.ts", "\nexport const v = (a: number) => (a > 1 ? 1 : a > 0 ? 2 : 3);\n", "nested-ternary"],
      ["apps/web/src/x/c.tsx", '\nexport const A = ({ on }: { on: boolean }) => <i className={on ? "a" : "b"} />;\n', "class-condition"],
    ]) {
      const r = stage(name, text);
      assert.notEqual(r.status, 0, name);
      for (const part of [name, rule]) assert.ok(r.out.includes(part), `${part}\n${r.out}`);
      assert.match(r.out, new RegExp(`${name.replace(/\./g, "\\.")}\\D{0,3}2\\b`), r.out);
    }
    assert.equal(stage("apps/web/src/x/ok.css", "@variant md { .a { display: none; } }\n").status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// 작업 0515 (#695) — npm install 이 저절로 바꾼 잠금 파일이 커밋에 섞이지 않게
test("0515 같은 폴더 package.json 없이 스테이징한 잠금 파일만 걸림", () => {
  assert.deepEqual(lockfileOnly(["package-lock.json", "apps/web/src/a.ts"]), ["package-lock.json"]);
  assert.deepEqual(lockfileOnly(["package.json", "package-lock.json"]), []);
  assert.deepEqual(lockfileOnly(["storybook/package-lock.json"]), ["storybook/package-lock.json"]);
  assert.deepEqual(lockfileOnly(["storybook/package-lock.json", "package.json", "apps/web/package.json"]), ["storybook/package-lock.json"]);
  assert.deepEqual(lockfileOnly(["package.json", "apps/web/src/package-lock.json.md"]), []);
  // npm workspaces: 작업 공간 의존성을 바꾸면 루트 잠금 파일만 함께 바뀜
  for (const pkg of ["apps/web/package.json", "packages/ui/package.json"]) assert.deepEqual(lockfileOnly([pkg, "package-lock.json"]), [], pkg);
  assert.deepEqual(lockfileOnly(["storybook/package-lock.json", "apps/web/package.json"]), ["storybook/package-lock.json"]);
  // 작업 공간 바로 아래가 아닌 package.json 은 루트 잠금 파일의 근거가 아님
  for (const pkg of ["storybook/package.json", "apps/web/fixtures/package.json"]) assert.deepEqual(lockfileOnly([pkg, "package-lock.json"]), ["package-lock.json"], pkg);
});

test("0515 CLI: 잠금 파일만이면 막고 되돌리는 법 안내 · package.json 함께 · ALLOW_LOCKFILE=1 은 통과", () => {
  const dir = tmp("lock-");
  const git = (...a) => execFileSync("git", a, { cwd: dir, env: cleanEnv, stdio: "pipe" });
  const stage = (names, env = {}) => {
    git("rm", "-rfq", "--cached", "--ignore-unmatch", ".");
    for (const name of names) {
      mkdirSync(join(dir, name, ".."), { recursive: true });
      writeFileSync(join(dir, name), "{}\n");
      git("add", "-f", name);
    }
    const r = spawnSync("node", [SCRIPT], { cwd: dir, env: { ...cleanEnv, ...env }, encoding: "utf8" });
    return { status: r.status, out: r.stdout + r.stderr };
  };
  try {
    git("init", "-q");
    const bad = stage(["storybook/package-lock.json"]);
    assert.notEqual(bad.status, 0);
    for (const hint of ["git restore --staged storybook/package-lock.json", "git checkout -- storybook/package-lock.json", "ALLOW_LOCKFILE=1"]) assert.ok(bad.out.includes(hint), `${hint}\n${bad.out}`);
    assert.equal(stage(["storybook/package.json", "storybook/package-lock.json"]).status, 0);
    assert.equal(stage(["storybook/package-lock.json"], { ALLOW_LOCKFILE: "1" }).status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
