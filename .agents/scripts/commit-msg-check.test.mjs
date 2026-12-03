// 작업 0451 R3 — 커밋 메시지 검사 · node --test .agents/scripts/commit-msg-check.test.mjs
// 약속: checkMessage(글) → 통과면 null, 막으면 안내 글(문자열) · CLI: node commit-msg-check.mjs <메시지 파일> → 통과 0
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkMessage } from "./commit-msg-check.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SCRIPT = fileURLToPath(new URL("./commit-msg-check.mjs", import.meta.url));

test("허용 형식은 통과", () => {
  for (const m of [
    "작업 0451: husky git 훅",
    "작업 0451: 패치(버그): 초점 표시 수정",
    "작업 0451: 패치(보안): 의존성 올림",
    "운영 반영 2026-12-03 (2): 문구 수정",
    "운영 v1.4.0",
    "Merge pull request #568 from kyungchan3007/task/0450-public-cleanup",
    "Merge branch 'develop' into task/0451-husky-hooks",
    'Revert "작업 0451: husky git 훅"',
    "되돌림: 작업 0451",
    "Bump next from 16.0.0 to 16.0.1",
    "작업 0451: 제목\n\n- 본문 불릿\n",
    "작업 0451: 제목\n# Please enter the commit message\n# Co-Authored-By: 주석 줄\n",
  ]) assert.equal(checkMessage(m), null, m);
});

test("틀린 형식은 막고 허용 형식을 안내", () => {
  for (const m of ["fix: 버그", "작업: 번호 없음", "작업 45: 번호 짧음", "작업 0451 콜론 없음", "작업 0451:", "운영 반영 12-03: 날짜 형식", "WIP", "", "# 주석뿐\n"]) {
    const r = checkMessage(m);
    assert.equal(typeof r, "string", JSON.stringify(m));
    assert.match(r, /작업 NNNN/, JSON.stringify(m));
  }
});

test("서명 줄은 막음", () => {
  for (const line of ["Co-Authored-By: someone <a@b.c>", "co-authored-by: someone <a@b.c>", "🤖 Generated with [Claude Code](https://claude.com)", "Generated with Claude Code"]) {
    assert.equal(typeof checkMessage(`작업 0451: 제목\n\n${line}\n`), "string", line);
  }
});

test("CLI: 메시지 파일을 읽어 통과 0 · 막으면 0 아님 + 안내", () => {
  mkdirSync(join(ROOT, ".tmp"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".tmp", "msg-"));
  try {
    const run = (text) => {
      const f = join(dir, "MSG");
      writeFileSync(f, text);
      return spawnSync("node", [SCRIPT, f], { encoding: "utf8" });
    };
    assert.equal(run("작업 0451: 제목\n").status, 0);
    const bad = run("fix: 버그\n");
    assert.notEqual(bad.status, 0);
    assert.match(bad.stdout + bad.stderr, /작업 NNNN/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
