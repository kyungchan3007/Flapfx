// subagent-guard 판정 테스트 (작업 0606)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { decide, isLogRead, pipelines, SEARCH_LIMIT, searchCount } from "./subagent-guard.mjs";

const bash = (command, extra = {}) => ({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command }, ...extra });
const tool = (name, extra = {}) => ({ hook_event_name: "PreToolUse", tool_name: name, tool_input: {}, ...extra });
const B = "dev-builder@hav";

test("R1 사람 세션 · geo · review 는 막지 않음", () => {
  for (const seat of [undefined, "", "claude-desktop@external", "dev-geo@hav", "rev-review@hav"]) {
    assert.equal(decide(bash("gh run view 1 --log-failed"), seat).reason, null, String(seat));
    assert.equal(decide(tool("Grep"), seat, 9).reason, null, String(seat));
  }
});

test("R2 서브에이전트 안 호출은 막지도 세지도 않음", () => {
  const r = decide(bash("gh run view 1 --log", { agent_type: "log-reader" }), "dev-lead@hav");
  assert.equal(r.reason, null);
  assert.deepEqual(decide(tool("Grep", { agent_type: "code-finder" }), B, 1), { reason: null, count: 1 });
});

test("R3 CI 로그 명령은 네 자리 모두 막고 맞는 서브에이전트를 안내", () => {
  const cases = { "dev-lead@hav": "log-reader", "dev-test@hav": "spec-reader", "dev-data@hav": "data-reader", "dev-builder@hav": "code-finder" };
  for (const [seat, reader] of Object.entries(cases)) {
    const r = decide(bash("gh run view 123 --log-failed"), seat);
    assert.match(r.reason ?? "", new RegExp(reader), seat);
  }
  for (const c of [
    "gh run view 123 --log",
    "cd x && gh run view 123 --job 9 --log | tail -50",
    "GH_PAGER= gh run view 1 --log-failed",
    "gh api repos/o/r/actions/jobs/42/logs",
    "gh api repos/o/r/actions/runs/42/logs > a.zip",
  ]) assert.equal(isLogRead(c), true, c);
  for (const c of [
    "gh run view 123",
    "gh run view 123 --json conclusion",
    "gh run list --limit 3",
    "gh pr view 5 --json statusCheckRollup",
    "gh api repos/o/r/actions/runs/42",
    "echo 'gh run view 1 --log'",
    "git log --oneline -3",
  ]) assert.equal(isLogRead(c), false, c);
});

test("R4 검색 세기: 첫 명령만 · 파이프 뒤 걸러내기는 세지 않음", () => {
  for (const c of ["grep -rn foo src", "rg foo", "find . -name '*.ts'", "cd apps && git grep -n foo", "LC_ALL=C grep x f", "git grep x | head"]) {
    assert.equal(searchCount(bash(c)), 1, c);
  }
  for (const c of ["gh pr list | grep x", "git log --oneline | grep 작업", "cat a.txt", "ls src", "npm test", "echo grep"]) {
    assert.equal(searchCount(bash(c)), 0, c);
  }
  assert.equal(searchCount(tool("Grep")), 1);
  assert.equal(searchCount(tool("Glob")), 1);
  assert.equal(searchCount(tool("Read")), 0);
});

test("R5 builder · test 는 세 번째 검색부터 막음", () => {
  let count = 0;
  for (let i = 0; i < SEARCH_LIMIT; i++) {
    const r = decide(tool("Grep"), B, count);
    assert.equal(r.reason, null);
    count = r.count;
  }
  assert.equal(count, SEARCH_LIMIT);
  const r = decide(bash("grep -rn foo ."), B, count);
  assert.match(r.reason ?? "", /code-finder/);
  assert.equal(r.count, count);
  assert.equal(decide(tool("Grep"), "dev-test@hav", SEARCH_LIMIT).reason !== null, true);
  // lead · data 는 검색을 세지 않음
  assert.deepEqual(decide(tool("Grep"), "dev-lead@hav", 99), { reason: null, count: 99 });
  assert.deepEqual(decide(tool("Grep"), "dev-data@hav", 99), { reason: null, count: 99 });
});

test("R6 서브에이전트 호출 · 새 지시 뒤 다시 셈", () => {
  assert.equal(decide(tool("Agent"), B, 5).count, 0);
  assert.equal(decide(tool("Task"), B, 5).count, 0);
  assert.equal(decide({ hook_event_name: "UserPromptSubmit", prompt: "x" }, B, 5).count, 0);
  assert.equal(decide(tool("Read"), B, 2).count, 2);
});

test("R7 명령 나누기: 따옴표 · heredoc 안은 명령이 아님", () => {
  assert.deepEqual(pipelines("a | b && c; d").map((p) => p.map((s) => s.trim())), [["a", "b"], ["c"], ["d"]]);
  assert.equal(searchCount(bash("echo 'x; grep y'")), 0);
  assert.equal(searchCount(bash("cat > f <<'EOF'\ngrep x\nEOF")), 0);
});

test("R8 훅 실행: 팀 자리는 exit 2 · 사람 세션 · 고장 입력은 통과", () => {
  const script = fileURLToPath(new URL("./subagent-guard.mjs", import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), "sg-"));
  const run = (input, seat) => {
    try {
      execFileSync("node", [script], { input, env: { ...process.env, CLAUDE_PROJECT_DIR: dir, OPENRIG_SESSION_NAME: seat ?? "" }, stdio: ["pipe", "pipe", "pipe"] });
      return 0;
    } catch (e) {
      return e.status;
    }
  };
  try {
    const log = JSON.stringify(bash("gh run view 1 --log-failed", { session_id: "s1" }));
    assert.equal(run(log, "dev-lead@hav"), 2);
    assert.equal(run(log, ""), 0);
    assert.equal(run("{고장", "dev-lead@hav"), 0);
    const g = JSON.stringify(tool("Grep", { session_id: "s2" }));
    assert.deepEqual([run(g, B), run(g, B), run(g, B)], [0, 0, 2]);
    assert.equal(run(JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: "s2" }), B), 0);
    assert.equal(run(g, B), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
