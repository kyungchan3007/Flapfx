// 하네스 스크립트 테스트 — node --test .agents/scripts/
import assert from "node:assert/strict";
import { test } from "node:test";
import { currentSpec, globToRegExp, isTestFile, matchesAny, planSection, readList } from "./lib.mjs";
import { protectedHits } from "./protected-check.mjs";
import { outOfPlan, removedAssertions } from "./scope-check.mjs";
import { emptyTemplate } from "./spec-check.mjs";
import { decide, isOutside, writeTargets } from "./outside-guard.mjs";
import { englishReason, lastTurnTexts } from "./korean-gate.mjs";
import { classifyBash, resultOf, safeFile, stripText, taskFor, toActivity } from "./activity.mjs";
import { summarize as auditSummary } from "./audit-report.mjs";
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as pathJoin } from "node:path";
import { execFileSync } from "node:child_process";

test("glob: ** · * · 폴더", () => {
  assert.ok(globToRegExp("src/cart/**").test("src/cart/a/b.ts"));
  assert.ok(globToRegExp("**/*.test.ts").test("src/a.test.ts"));
  assert.ok(globToRegExp("**/*.test.ts").test("a.test.ts"));
  assert.ok(!globToRegExp("src/*.ts").test("src/a/b.ts"));
  assert.ok(globToRegExp("docs/").test("docs/x.md"));
  assert.ok(matchesAny("AGENTS.md", ["AGENTS.md"]));
});

test("보호 파일: 목록에 걸린 것만", () => {
  assert.deepEqual(protectedHits(["src/a.ts", ".agents/checks.sh", "pnpm-lock.yaml"], [".agents/checks.sh", "pnpm-lock.yaml"]), [".agents/checks.sh", "pnpm-lock.yaml"]);
});

test("plan.md 섹션: 주석 · 빈 불릿 · 체크박스 제외, 백틱 제거", () => {
  const plan = "## 파일 계획\n<!-- 설명 -->\n- `src/cart/**`\n- \n- [ ] 이건 아님\n## 계획 밖 변경 이유\n- src/ui/Button.tsx — 공용 버튼 색 버그\n";
  assert.deepEqual(planSection(plan, "파일 계획"), ["src/cart/**"]);
  assert.deepEqual(planSection(plan, "계획 밖 변경 이유"), ["src/ui/Button.tsx — 공용 버튼 색 버그"]);
});

test("범위: 계획 · specs · 이유 적힌 파일은 통과, 나머지는 경고", () => {
  const files = ["src/cart/qty.ts", "src/ui/Button.tsx", "src/ui/Card.tsx", ".agents/specs/0001-x/plan.md"];
  assert.deepEqual(outOfPlan(files, ["src/cart/**"], ["src/ui/Button.tsx — 이유"]), ["src/ui/Card.tsx"]);
});

test("테스트 약화: 지워진 단언 줄만 센다", () => {
  const diff = "--- a/x.test.ts\n+++ b/x.test.ts\n-  expect(a).toBe(1)\n+  expect(a).toBe(2)\n-  const y = 1\n";
  assert.equal(removedAssertions(diff), 1);
  assert.ok(isTestFile("src/a.test.ts") && isTestFile("tests/a.ts") && !isTestFile("src/a.ts"));
});

test("작업 기록: 템플릿 그대로면 빈 것", () => {
  assert.ok(emptyTemplate("# 요청 원문\n\n<!-- 붙여 넣기 -->\n"));
  assert.ok(emptyTemplate("# 계획\n## 무엇을\n-\n- [ ] \n"));
  assert.ok(!emptyTemplate("# 요청 원문\n장바구니 수량 버그 고쳐 줘\n"));
});

test("밖 쓰기: 쓰기 대상만 뽑는다", () => {
  assert.deepEqual(writeTargets("bash x.sh > $HOME/.out 2>&1"), ["$HOME/.out"]);
  assert.deepEqual(writeTargets("cmd | tee -a /tmp/log && rm -f /tmp/a"), ["/tmp/log", "/tmp/a"]);
  assert.deepEqual(writeTargets("cp src/a.ts /tmp/b.ts"), ["/tmp/b.ts"]);
  assert.deepEqual(writeTargets("cat /etc/hosts && echo hi 2>/dev/null"), []); // 2> 는 표준 에러 리다이렉션, /dev 는 어차피 허용
});

test("밖 쓰기: 프로젝트 안 · /dev 는 허용, 밖은 차단", () => {
  const root = "/work/app";
  assert.ok(!isOutside("src/a.ts", root));
  assert.ok(!isOutside(".tmp/log", root));
  assert.ok(!isOutside("/dev/null", root));
  assert.ok(isOutside("/tmp/log", root));
  assert.ok(isOutside("../other/x", root));
  assert.ok(isOutside("~/x", root));
  // heredoc 본문 속 글자는 쓰기 대상이 아님 · 첫 줄의 리다이렉션은 그대로 검사
  assert.equal(decide({ tool_name: "Bash", tool_input: { command: "cat > .tmp/p.md <<'EOF'\n주석 <경로>/memory · a >/etc/x\nEOF\nls" } }, root), null);
  assert.ok(decide({ tool_name: "Bash", tool_input: { command: "cat > /tmp/p.md <<'EOF'\n안전\nEOF" } }, root));
  assert.ok(decide({ tool_name: "Bash", tool_input: { command: "cat <<EOF\nx\nEOF\necho hi > /tmp/after" } }, root));
  // 이 프로젝트의 기억 폴더만 예외 · 다른 프로젝트 기억 · 그 위 폴더는 계속 막음
  assert.ok(!isOutside("~/.claude/projects/-work-app/memory/a.md", root));
  assert.ok(isOutside("~/.claude/projects/-work-other/memory/a.md", root));
  assert.ok(isOutside("~/.claude/projects/-work-app/settings.json", root));
  assert.ok(isOutside("~/.claude/projects/-work-app/memory/../x.md", root));
  assert.ok(decide({ tool_name: "Bash", tool_input: { command: "cd /work/app && bash g.sh > /tmp/g.log" } }, root));
  assert.equal(decide({ tool_name: "Bash", tool_input: { command: "cd /work/app && bash g.sh > .tmp/g.log 2>/dev/null" } }, root), null);
  assert.ok(decide({ tool_name: "Write", tool_input: { file_path: "/Users/me/notes.md" } }, root));
  assert.equal(decide({ tool_name: "Write", tool_input: { file_path: "/work/app/src/a.ts" } }, root), null);
  assert.equal(decide({ tool_name: "Read", tool_input: { file_path: "/etc/hosts" } }, root), null);
});

// 오케스트레이션 뼈대 — 지침서마다 필수 칸이 있는지 (내용은 비어도 됨)
import { existsSync as exists, readFileSync as read, readdirSync as list } from "node:fs";
const ORCH = new URL("../orchestration/", import.meta.url);
// main 에는 팀 지침 · 작업 틀이 없다(작업 0427) — 읽을 폴더 · 파일이 없으면 건너뜀, 있으면(develop) 지금처럼 검사
const SKIP_NO_ORCH = "main 에는 팀 지침 · 작업 틀 없음";
const missingOrch = (...paths) => (paths.every((p) => exists(new URL(p, ORCH))) ? false : SKIP_NO_ORCH);
const missingSpecTemplate = () => (exists(new URL("../specs/_template-full/", import.meta.url)) ? false : SKIP_NO_ORCH);
const headings = (file) => read(new URL(file, ORCH), "utf8").split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).trim());
const ROLE_SECTIONS = ["목적", "먼저 읽을 것", "할 일", "하지 않을 것", "받는 것", "넘기는 것", "완료 기준"];
const PATTERN_SECTIONS = ["언제 쓰나", "참여 역할", "흐름", "단계", "전달물", "합류 · 판정", "충돌 방지", "주의"];

test("오케스트레이션: 역할 지침서 필수 칸", { skip: missingOrch("roles/") }, () => {
  for (const f of list(new URL("roles/", ORCH)).filter((f) => f.endsWith(".md"))) {
    const missing = ROLE_SECTIONS.filter((s) => !headings(`roles/${f}`).includes(s));
    assert.deepEqual(missing, [], `roles/${f} 에 빠진 칸`);
  }
});

test("오케스트레이션: 패턴 지침서 필수 칸", { skip: missingOrch("patterns/") }, () => {
  for (const f of list(new URL("patterns/", ORCH)).filter((f) => f.endsWith(".md"))) {
    const missing = PATTERN_SECTIONS.filter((s) => !headings(`patterns/${f}`).includes(s));
    assert.deepEqual(missing, [], `patterns/${f} 에 빠진 칸`);
  }
});

test("오케스트레이션: 6요소 · 4패턴이 README에 연결됨", { skip: missingOrch("README.md") }, () => {
  const readme = read(new URL("README.md", ORCH), "utf8");
  for (const s of ["분해·배정", "흐름", "전달물", "상태 공유", "합류·판정", "충돌 방지", "역할 분리", "병렬 분산", "감독자-작업자", "토론"]) assert.ok(readme.includes(s), s);
});

import { requiredDocs } from "./spec-check.mjs";
test("작업 기록: 작은 작업은 prd · sdd, 큰 작업은 trace 까지 (작업 0482)", () => {
  assert.deepEqual(requiredDocs(() => false, "quick"), ["prd.md", "sdd.md"]);
  assert.deepEqual(requiredDocs((f) => f === "prd.md"), ["prd.md", "sdd.md"]);
  assert.deepEqual(requiredDocs((f) => f === "trace.md"), ["prd.md", "sdd.md", "trace.md"]);
  assert.deepEqual(requiredDocs(() => false, "full"), ["prd.md", "sdd.md", "trace.md"]);
});

test("작업 기록: 작은 작업 템플릿은 prd · sdd (plan · trace 없음) · 빈 것으로 판정 (작업 0482)", { skip: missingSpecTemplate() }, () => {
  for (const f of ["prd.md", "sdd.md"]) assert.ok(emptyTemplate(read(new URL(`../specs/_template/${f}`, import.meta.url), "utf8")), `${f} 템플릿은 빈 것으로 판정`);
  for (const f of ["plan.md", "trace.md"]) assert.equal(fsExists(new URL(`../specs/_template/${f}`, import.meta.url)), false, f);
});

test("작업 기록: 큰 작업 템플릿은 빈 것으로 판정 · 필수 칸", { skip: missingSpecTemplate() }, () => {
  for (const f of ["request.md", "prd.md", "sdd.md", "trace.md"]) assert.ok(emptyTemplate(read(new URL(`../specs/_template-full/${f}`, import.meta.url), "utf8")), `${f} 템플릿은 빈 것으로 판정`);
  const sdd = read(new URL("../specs/_template-full/sdd.md", import.meta.url), "utf8");
  for (const s of ["접근", "대안 · 트레이드오프", "파일 계획", "계획 밖 변경 이유", "위험", "검증 계획", "계획과 달라진 점"]) assert.ok(sdd.includes(`## ${s}`), s);
});

import { loopMode } from "./loop-mode.mjs";
test("루프: LOOP 우선, 없으면 trace.md 있으면 full (작업 0482)", () => {
  assert.equal(loopMode({ env: "", has: () => false }), "quick");
  assert.equal(loopMode({ env: "", has: (f) => f === "sdd.md" || f === "prd.md" }), "quick");
  assert.equal(loopMode({ env: "", has: (f) => f === "trace.md" }), "full");
  assert.equal(loopMode({ env: "full", has: () => false }), "full");
  assert.equal(loopMode({ env: "quick", has: (f) => f === "trace.md" }), "quick");
});


// 실제 이 세션 대화 기록으로 잰 기준: 영어로 쓴 답 69개 모두 잡고 한국어 답 81개는 하나도 안 막음 (작업 0025)
test("한국어 게이트: 영어 답은 막고, 기술 용어 섞인 한국어 답은 통과", () => {
  assert.ok(englishReason("Now the harness files."));
  assert.ok(englishReason("While CI runs, I'm starting the second task, **monorepo conversion**."));
  assert.ok(englishReason("요약입니다.\n\nThe tooltip works too, the earlier screenshot was simply taken before it appeared."));
  assert.equal(englishReason("PR #20 을 올렸습니다. Worker · D1 · Cron · Hono 를 로컬에서 확인했습니다."), null);
  assert.equal(englishReason("`apps/api/src/index.ts` 와 [Hono Best Practices](https://hono.dev) 를 봤습니다."), null);
  assert.equal(englishReason("```bash\nnpx wrangler deploy --dry-run --outdir dist\n```\n위 명령을 실행하세요."), null);
});

test("한국어 게이트: 마지막 사람 메시지 뒤 에이전트 글만 (도구 결과는 사람 메시지가 아님)", () => {
  const line = (o) => JSON.stringify(o);
  const jsonl = [
    line({ type: "user", message: { content: "첫 질문" } }),
    line({ type: "assistant", message: { content: [{ type: "text", text: "Old English answer that was already fixed" }] } }),
    line({ type: "user", message: { content: "둘째 질문" } }),
    line({ type: "assistant", message: { content: [{ type: "text", text: "확인하겠습니다." }, { type: "tool_use" }] } }),
    line({ type: "user", message: { content: [{ type: "tool_result", content: "ok" }] } }),
    line({ type: "assistant", message: { content: [{ type: "text", text: "Done with the check." }] } }),
  ].join("\n");
  assert.deepEqual(lastTurnTexts(jsonl), ["확인하겠습니다.", "Done with the check."]);
});

test("실시간 기록: 명령 · 경로 · 내용은 안 나가고 종류 · 고정 문장 · 파일 이름만", () => {
  const root = "/repo";
  const post = (tool_name, tool_input, tool_response) => toActivity({ hook_event_name: "PostToolUse", tool_name, tool_input, tool_response }, root, "0046");
  const edit = post("Edit", { file_path: "/repo/apps/api/src/store.ts", old_string: "비밀 내용", new_string: "x" });
  assert.deepEqual(edit, { kind: "edit", label: "코드 수정", file: "store.ts", ok: null, task: "0046" });
  const bash = post("Bash", { command: "curl -H 'authorization: Bearer abc' https://x" }, { stdout: "ghp_secretsecretsecret" });
  assert.deepEqual(bash, { kind: "run", label: "API 확인", file: null, ok: null, task: "0046" });
  assert.ok(!JSON.stringify(bash).includes("Bearer") && !JSON.stringify(bash).includes("ghp_"));
});

test("실시간 기록: 비밀 파일 이름은 버림", () => {
  for (const p of ["/repo/.env", "/repo/apps/api/.dev.vars", "/repo/.env.local", "/repo/0123456789abcdef0123456789abcdef.txt", "/repo/a b.ts"]) assert.equal(safeFile(p), null, p);
  assert.equal(safeFile("/repo/page.test.tsx"), "page.test.tsx");
});

test("실시간 기록: 명령 분류 · 통과/실패", () => {
  assert.equal(classifyBash("ALLOW_PROTECTED=1 bash .agents/checks.sh > .tmp/gate.log").kind, "gate");
  assert.equal(classifyBash("cd apps/api && npx vitest run").kind, "test");
  assert.equal(classifyBash("git commit -F -").kind, "commit");
  assert.equal(classifyBash("gh pr create --label x").label, "PR 만듦");
  assert.equal(classifyBash("npm i three").kind, "install");
  assert.equal(classifyBash("grep -n x src").kind, "search");
  assert.equal(classifyBash("python3 x.py").label, "명령 실행");
  assert.equal(resultOf("gate", " 결과: ✅ ALL PASS (quick)"), true);
  assert.equal(resultOf("gate", "  ❌ FAIL — 테스트"), false);
  assert.equal(resultOf("test", "Tests  52 passed (52)"), true);
  assert.equal(resultOf("test", "Tests  1 failed | 51 passed"), false);
  assert.equal(resultOf("run", "passed"), null);
});

test("실시간 기록: 한 번에 커밋 · 올림 · PR 을 하면 가장 멀리 간 일 · PR 설명 글 속 checks.sh 는 무시 (작업 0066)", () => {
  const body = "gh pr create --title \"t\" --body \"$(cat <<'EOF'\n- `bash .agents/checks.sh` ALL PASS\nEOF\n)\"";
  assert.equal(classifyBash(`git add -A && git commit -q -m "x" && git push -q -u origin task/0065-a; ${body}; gh pr checks task/0065-a --watch`).label, "PR 만듦");
  assert.equal(classifyBash("git commit -q -m \"게이트 checks.sh 통과\"").label, "커밋");
  assert.equal(classifyBash("gh pr merge 66 --squash --delete-branch; git switch -q main").label, "PR 머지");
  assert.equal(classifyBash("git add -A && git commit -q -m x && git push -q -u origin task/0066-a").label, "브랜치 올림");
  assert.equal(classifyBash("bash .agents/checks.sh 2>&1 | grep -E \"결과|FAIL\"").kind, "gate");
  assert.equal(stripText("echo 'a checks.sh' \"b\" c"), "echo '' \"\" c");
});

test("실시간 기록: 머지 뒤 main 으로 돌아와도 배포 기록은 마지막 작업 번호 (작업 0066)", () => {
  const root = mkdtempSync(pathJoin(tmpdir(), "act-"));
  try {
    assert.equal(taskFor(root, null, "pr", 1000), null); // 기억한 게 없으면 없음
    assert.equal(taskFor(root, "0065", "gate", 1000), "0065");
    assert.equal(taskFor(root, null, "pr", 2000), "0065"); // main 에서 머지
    assert.equal(taskFor(root, null, "read", 2000), null); // 배포 쪽이 아니면 붙이지 않음
    assert.equal(taskFor(root, null, "pr", 1000 + 4 * 60 * 60 * 1000), null); // 3시간 넘으면 버림
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("실시간 기록: 하네스가 막을 쓰기는 실행 전에 🛑 · 그 밖의 실행 전 · 잡음 도구는 안 보냄", () => {
  const pre = (tool_name, tool_input) => toActivity({ hook_event_name: "PreToolUse", tool_name, tool_input }, "/repo", null);
  assert.equal(pre("Write", { file_path: "/etc/x" })?.kind, "blocked");
  assert.equal(pre("Write", { file_path: "/repo/a.ts" }), null);
  assert.equal(toActivity({ hook_event_name: "PostToolUse", tool_name: "mcp__ccd_turn__update_plan", tool_input: {} }, "/repo"), null);
});

test("작업 폴더 찾기: CI(떨어진 HEAD)는 GITHUB_HEAD_REF 로 (작업 0102)", () => {
  const dir = mkdtempSync(pathJoin(tmpdir(), "spec-"));
  try {
    mkdirSync(pathJoin(dir, ".agents/specs/0102-ci-branch-spec"), { recursive: true });
    const s = currentSpec(dir, { GITHUB_HEAD_REF: "task/0102-ci-branch-spec" });
    assert.equal(s.id, "0102");
    assert.equal(s.dir, pathJoin(".agents/specs", "0102-ci-branch-spec"));
    assert.equal(currentSpec(dir, { GITHUB_HEAD_REF: "" }).id, null); // 저장소가 아니면 브랜치 없음
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("보안 점검: 서비스는 전부 · 개발 도구는 높음 이상만 · 이상한 결과는 실패", () => {
  const meta = { metadata: { vulnerabilities: { total: 1 } } };
  const prod = { ...meta, vulnerabilities: { hono: { name: "hono", severity: "low", range: "<4", fixAvailable: true } } };
  const all = {
    ...meta,
    vulnerabilities: {
      hono: { name: "hono", severity: "low", range: "<4", fixAvailable: true },
      a: { name: "a", severity: "moderate", range: "*", fixAvailable: true },
      b: { name: "b", severity: "high", range: "1|2", fixAvailable: false },
    },
  };
  const r = auditSummary(prod, all);
  assert.equal(r.count, 2);
  assert.match(r.body, /\| hono \| low \| 서비스 /);
  assert.match(r.body, /\| b \| high \| 개발 도구 \| 1 2 \| 불가 \|/);
  assert.doesNotMatch(r.body, /\| a \|/);
  assert.equal(auditSummary(meta, meta).count, 0);
  assert.throws(() => auditSummary({ error: "ENOTFOUND" }, meta));
});

// ───────── 작업 0243 — 게이트: Quick PR 도 CI e2e · 작업 기록 검사 먼저 (테스트 먼저 · 구현 전에는 FAIL 이 정상) ─────────
//
// builder 가 만들 것  ※ 이름 · 모양은 이 테스트의 가정 — 다르게 하려면 먼저 lead 에게 알림
//   1) .agents/scripts/e2e-needed.mjs — export function e2eNeeded(files: string[]): boolean
//        바뀐 파일이 .agents/** · docs/** · *.md(어느 폴더든) · apps/api/data/** 뿐이면 false · 하나라도 그 밖이면 true · 빈 목록은 false
//        (.github/** · package.json · apps/** 소스 · packages/** 는 화면 · 빌드에 영향이 있을 수 있어 true — plan.md 애매한 곳)
//   2) .agents/checks.sh 순서 — 작업 기록(spec-check) · 보호 파일 검사가 프로젝트 검사(typecheck · lint · test · build · test:e2e)보다 먼저 ·
//        작업 기록이 실패하면 build · test:e2e 를 돌리지 않고 바로 FAIL (긴 단계를 버리지 않음)
//   3) CI 의 PR 실행(CI=true · GITHUB_EVENT_NAME=pull_request)에서 Quick 이어도 e2eNeeded(origin/main 기준 바뀐 파일)가 참이면 build · test:e2e 를 돌림
//        로컬(CI 없음)은 지금 그대로(Quick 은 typecheck · lint · test) · push(main) 이벤트도 지금 그대로 · Full 은 늘 build · test:e2e
//   (checks.yml 의 라벨 조건은 YAML 이라 이 테스트 대상이 아님 — lead 가 글로 확인)
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, cpSync, existsSync as fsExists, readFileSync as fsRead, writeFileSync } from "node:fs";
import { dirname as pathDirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = pathDirname(fileURLToPath(import.meta.url));
const REPO = pathJoin(HERE, "..", "..");

test("e2e 필요 판정: 문서 · 하네스 · 사이트 밖 자료만 바뀌면 false · 빈 목록도 false (작업 0243)", async () => {
  const { e2eNeeded } = await import("./e2e-needed.mjs");
  assert.equal(e2eNeeded([]), false);
  assert.equal(e2eNeeded([".agents/checks.sh"]), false);
  assert.equal(e2eNeeded([".agents/specs/0243-x/plan.md", ".agents/scripts/harness.test.mjs"]), false);
  assert.equal(e2eNeeded(["docs/domain/airfare-calendar.md", "docs/marketing/2026-11-20/문구.md"]), false);
  assert.equal(e2eNeeded(["README.md", "AGENTS.md", "apps/web/README.md"]), false); // *.md 는 어느 폴더든
  assert.equal(e2eNeeded(["apps/api/data/geo-answers/2026-11-20.json"]), false);
  assert.equal(e2eNeeded([".agents/orchestration/TASKS.md", "docs/a.md", "apps/api/data/x.json", "CLAUDE.md"]), false);
});

test("e2e 필요 판정: 그 밖이 하나라도 있으면 true — 화면 · API · 패키지 · 워크플로 · 설정 (작업 0243)", async () => {
  const { e2eNeeded } = await import("./e2e-needed.mjs");
  for (const f of ["apps/web/src/app/page.tsx", "apps/web/e2e/home.spec.ts", "apps/api/src/index.ts", "packages/ui/src/a.tsx", ".github/workflows/checks.yml", "package.json", "turbo.json", "apps/web/next.config.ts", "apps/web/public/robots.txt"]) {
    assert.equal(e2eNeeded([f]), true, f);
  }
  assert.equal(e2eNeeded(["docs/a.md", "apps/web/src/a.tsx"]), true, "문서와 섞여도 화면 파일이 있으면 true");
  assert.equal(e2eNeeded([".agents/specs/x/plan.md", ".github/workflows/checks.yml"]), true);
});

test("e2e 필요 판정: 폴더 이름이 비슷한 것은 속지 않음 · 데이터 폴더는 apps/api/data 만 (작업 0243)", async () => {
  const { e2eNeeded } = await import("./e2e-needed.mjs");
  assert.equal(e2eNeeded([".agentsx/a.ts"]), true);
  assert.equal(e2eNeeded(["docsx/a.ts"]), true);
  assert.equal(e2eNeeded(["apps/api/database.ts"]), true);
  assert.equal(e2eNeeded(["apps/api/data-loader.ts"]), true);
  assert.equal(e2eNeeded(["apps/web/data/x.json"]), true, "apps/web/data 는 사이트 자료라 true");
  assert.equal(e2eNeeded(["notes.md.ts"]), true, "확장자가 .md 로 끝나는 것만 문서");
});

// 가짜 npm · 가짜 검사 스크립트로 checks.sh 를 돌려 보는 모래판 — 진짜 빌드 · e2e · 운영 자료를 건드리지 않음
function sandbox({ changed = [], base = ["apps/web/src/seed.ts"] } = {}) {
  const root = mkdtempSync(pathJoin(tmpdir(), "hav-gate-"));
  const sh = (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8" });
  mkdirSync(pathJoin(root, ".agents", "scripts"), { recursive: true });
  mkdirSync(pathJoin(root, "bin"), { recursive: true });
  copyFileSync(pathJoin(REPO, ".agents", "checks.sh"), pathJoin(root, ".agents", "checks.sh"));
  if (fsExists(pathJoin(REPO, ".agents", "flaky.json"))) copyFileSync(pathJoin(REPO, ".agents", "flaky.json"), pathJoin(root, ".agents", "flaky.json")); // 3단계 격리 목록 (작업 0499)
  // 게이트가 *.test.mjs 전부를 돌리므로(0452) 모래판에는 가짜 harness.test 만 둠 — 다른 테스트는 진짜 저장소가 필요
  cpSync(pathJoin(REPO, ".agents", "scripts"), pathJoin(root, ".agents", "scripts"), { recursive: true, filter: (f) => !f.endsWith(".test.mjs") });
  const stub = (name, body) => writeFileSync(pathJoin(root, ".agents", "scripts", name), `import { appendFileSync } from "node:fs";\n${body}\n`);
  // 가짜: 부르면 기록만 남김 · 실패는 환경변수로 (진짜 검사는 이 모래판에 없음)
  stub("spec-check.mjs", `appendFileSync(process.env.GATE_LOG, "spec-check\\n"); process.exit(process.env.SPEC_FAIL === "1" ? 1 : 0);`);
  stub("protected-check.mjs", `appendFileSync(process.env.GATE_LOG, "protected\\n"); process.exit(process.env.PROTECTED_FAIL === "1" && process.env.ALLOW_PROTECTED !== "1" ? 1 : 0);`);
  stub("scope-check.mjs", `appendFileSync(process.env.GATE_LOG, "scope\\n"); process.exit(0);`);
  stub("loop-mode.mjs", `console.log(process.env.LOOP || "quick");`);
  stub("harness.test.mjs", `appendFileSync(process.env.GATE_LOG, "harness-test\\n");`);
  writeFileSync(pathJoin(root, "package.json"), JSON.stringify({ name: "sb", private: true, scripts: { typecheck: "x", lint: "x", test: "x", build: "x", "test:e2e": "x" } }));
  const npm = pathJoin(root, "bin", "npm");
  writeFileSync(
    npm,
    [
      "#!/bin/sh",
      "# 가짜 npm — npm run [-s] <스크립트> 만 기록 · 실패는 환경변수로 (작업 0246)",
      'for a in "$@"; do case "$a" in run|-s) ;; *) echo "npm:$a" >> "$GATE_LOG";; esac; done',
      '# 막지 않는 호출 = 인자에 @design 이 있고 반전(invert · (?!)이 없는 호출 · 그 밖의 test · test:e2e 호출은 막는 호출',
      'joined="$*"',
      'nonblocking=0',
      'case "$joined" in *@design*) case "$joined" in *invert*|*"(?!"*) ;; *) nonblocking=1;; esac;; esac',
      'case "$joined" in *test*) if [ "$nonblocking" = "1" ]; then [ "${DESIGN_FAIL:-}" = "1" ] && exit 1; else [ "${FUNC_FAIL:-}" = "1" ] && exit 1; fi;; esac',
      '# 0499: test:e2e 를 부르면 playwright JSON 보고서를 남김(NO_REPORT=1 이면 안 남김 · FAKE_REPORT 가 있으면 그 내용) — 보고서가 없으면 게이트가 실패해야 하므로',
      'case "$joined" in *test:e2e*) if [ -z "${NO_REPORT:-}" ]; then mkdir -p apps/web/test-results; if [ -n "${FAKE_REPORT:-}" ]; then printf "%s" "$FAKE_REPORT" > apps/web/test-results/report.json; else echo \'{"suites":[]}\' > apps/web/test-results/report.json; fi; fi;; esac',
      '# 0499 4단계: --affected 로 부르면 기준(TURBO_SCM_BASE)을 기록',
      'case "$joined" in *--affected*) echo "affected:${TURBO_SCM_BASE:-}" >> "$GATE_LOG";; esac',
      "exit 0",
      "",
    ].join("\n"),
  );
  chmodSync(npm, 0o755);
  for (const f of base) {
    mkdirSync(pathJoin(root, pathDirname(f)), { recursive: true });
    writeFileSync(pathJoin(root, f), "// base\n");
  }
  sh("git", ["init", "-q", "-b", "main"]);
  sh("git", ["config", "user.email", "t@t"]);
  sh("git", ["config", "user.name", "t"]);
  sh("git", ["add", "-A"]);
  sh("git", ["commit", "-q", "-m", "base"]);
  sh("git", ["update-ref", "refs/remotes/origin/main", "HEAD"]); // CI 에서 origin/main 기준 바뀐 파일을 구하는 자리
  sh("git", ["checkout", "-q", "-b", "task/x"]);
  for (const f of changed) {
    mkdirSync(pathJoin(root, pathDirname(f)), { recursive: true });
    writeFileSync(pathJoin(root, f), `// changed ${f}\n`);
  }
  sh("git", ["add", "-A"]);
  sh("git", ["commit", "-q", "--allow-empty", "-m", "change"]);
  const logDir = mkdtempSync(pathJoin(tmpdir(), "hav-gate-log-")); // 기록은 저장소 밖에 — 안에 두면 "바뀐 파일"로 잡혀 판정이 흐려짐
  const log = pathJoin(logDir, "gate.log");
  writeFileSync(log, "");
  return {
    root,
    run(env = {}, args = []) {
      writeFileSync(log, ""); // 같은 모래판에서 여러 번 돌려도 기록이 섞이지 않게
      const r = spawnSync("bash", [".agents/checks.sh", ...args], {
        cwd: root,
        encoding: "utf8",
        env: { PATH: `${pathJoin(root, "bin")}:${process.env.PATH}`, HOME: process.env.HOME ?? root, GATE_LOG: log, CLAUDE_PROJECT_DIR: root, ...env },
      });
      const calls = fsRead(log, "utf8").split("\n").filter(Boolean);
      return { status: r.status, out: `${r.stdout}${r.stderr}`, calls, npm: calls.filter((c) => c.startsWith("npm:")).map((c) => c.slice(4)) };
    },
    done: () => {
      rmSync(root, { recursive: true, force: true });
      rmSync(logDir, { recursive: true, force: true });
    },
  };
}
const CI_PR = { CI: "true", GITHUB_EVENT_NAME: "pull_request" };

test("모래판 점검: 지금 checks.sh 가 가짜 도구로 돎 — 로컬 Quick 은 typecheck · lint · test 만 (회귀 방지 · 0243 이전부터 통과해야 함)", () => {
  const sb = sandbox({ changed: ["apps/web/src/a.tsx"] });
  try {
    const r = sb.run();
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm, ["typecheck", "lint", "test"]);
  } finally {
    sb.done();
  }
});

test("순서: 작업 기록 · 보호 파일 검사가 프로젝트 검사(npm)보다 먼저 (작업 0243)", () => {
  const sb = sandbox({ changed: ["apps/web/src/a.tsx"] });
  try {
    const r = sb.run({ LOOP: "full" });
    const firstNpm = r.calls.findIndex((c) => c.startsWith("npm:"));
    assert.ok(firstNpm > 0, `프로젝트 검사가 돌아야 함 ${JSON.stringify(r.calls)}`);
    assert.ok(r.calls.indexOf("spec-check") >= 0 && r.calls.indexOf("spec-check") < firstNpm, `작업 기록이 먼저 ${JSON.stringify(r.calls)}`);
    assert.ok(r.calls.indexOf("protected") >= 0 && r.calls.indexOf("protected") < firstNpm, `보호 파일이 먼저 ${JSON.stringify(r.calls)}`);
  } finally {
    sb.done();
  }
});

test("조기 실패: 작업 기록이 실패하면 build · test:e2e 를 돌리지 않고 FAIL (Full · CI Quick 모두) (작업 0243)", () => {
  const sb = sandbox({ changed: ["apps/web/src/a.tsx"] });
  try {
    for (const env of [{ LOOP: "full" }, { ...CI_PR }, { LOOP: "full", ...CI_PR }]) {
      const r = sb.run({ SPEC_FAIL: "1", ...env });
      assert.notEqual(r.status, 0, "작업 기록 실패는 게이트 실패");
      assert.ok(!r.npm.includes("build"), `build 를 돌리면 안 됨 ${JSON.stringify(r.npm)}`);
      assert.ok(!r.npm.includes("test:e2e"), `test:e2e 를 돌리면 안 됨 ${JSON.stringify(r.npm)}`);
      assert.match(r.out, /FAIL — 작업 기록/);
      assert.match(r.out, /결과: ❌ FAIL/);
    }
  } finally {
    sb.done();
  }
});

test("작업 기록이 통과하면 Full 은 예전처럼 build · test:e2e 까지 돎 (조기 실패가 정상 실행을 줄이지 않음) (작업 0243)", () => {
  const sb = sandbox({ changed: ["apps/web/src/a.tsx"] });
  try {
    const r = sb.run({ LOOP: "full" });
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm, ["typecheck", "lint", "test", "build", "test:e2e"]);
    assert.match(r.out, /결과: ✅ ALL PASS/);
  } finally {
    sb.done();
  }
});

test("CI(PR) Quick: 화면에 영향 있는 파일이 바뀌면 build · test:e2e 도 돎 (작업 0243)", () => {
  for (const changed of [["apps/web/src/a.tsx"], [".github/workflows/checks.yml"], ["docs/a.md", "apps/api/src/index.ts"]]) {
    const sb = sandbox({ changed });
    try {
      const r = sb.run({ ...CI_PR });
      assert.equal(r.status, 0, r.out);
      assert.deepEqual(r.npm, ["typecheck", "lint", "test", "build", "test:e2e"], JSON.stringify(changed));
    } finally {
      sb.done();
    }
  }
});

test("CI(PR) Quick: 문서 · 하네스 · 쓰기 자료만 바뀌면 e2e 를 건너뜀 (작업 0243)", () => {
  for (const changed of [[".agents/orchestration/TASKS.md", ".agents/specs/0243-x/plan.md"], ["docs/domain/x.md", "README.md"], ["apps/api/data/geo-answers/2026-11-20.json"], []]) {
    const sb = sandbox({ changed });
    try {
      const r = sb.run({ ...CI_PR });
      assert.equal(r.status, 0, r.out);
      assert.deepEqual(r.npm, ["typecheck", "lint", "test"], JSON.stringify(changed));
    } finally {
      sb.done();
    }
  }
});

test("로컬 · push(main) 은 지금 그대로 — Quick 은 e2e 없음 (작업 0243)", () => {
  const sb = sandbox({ changed: ["apps/web/src/a.tsx"] });
  try {
    const local = sb.run();
    assert.deepEqual(local.npm, ["typecheck", "lint", "test"], "로컬(CI 없음)");
    const push = sb.run({ CI: "true", GITHUB_EVENT_NAME: "push" });
    assert.deepEqual(push.npm, ["typecheck", "lint", "test"], "main push");
  } finally {
    sb.done();
  }
});

test("CI(PR) Full 은 문서만 바뀌어도 늘 build · test:e2e (Full 은 줄이지 않음) (작업 0243)", () => {
  const sb = sandbox({ changed: ["docs/a.md"] });
  try {
    const r = sb.run({ ...CI_PR, LOOP: "full" });
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm, ["typecheck", "lint", "test", "build", "test:e2e"]);
  } finally {
    sb.done();
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0499 1단계 — develop 대상 PR 은 build 만이 아니라 고른 spec 을 실제로 돌림
//   [계약] checks.sh decide(): 대상 develop · selected → build + test:e2e 에 고른 spec 이름을 인자로
//          연결표 밖 파일 · 고르기 실패 → build + 전체 test:e2e(spec 인자 없음) · none → e2e 건너뜀
//          "build 만(SKIP_E2E=1)" 가지는 develop 분기에서 없어짐
// ─────────────────────────────────────────────────────────────────────────────
const DEVELOP_PR = { ...CI_PR, GITHUB_BASE_REF: "develop" };
// import 그래프(0499 2단계)가 읽을 최소 앱 — 기준 커밋에 페이지 하나 (그래프를 못 만들면 전체로 돌기 때문 · 바뀐 파일로 잡히지 않게 기준에 둠)
const APP_BASE = ["apps/web/src/seed.ts", "apps/web/src/app/page.tsx"];
function withMap(sb) {
  copyFileSync(pathJoin(REPO, ".agents", "e2e-map.json"), pathJoin(sb.root, ".agents", "e2e-map.json"));
  return sb;
}
const e2eArgs = (r) => r.npm.slice(r.npm.indexOf("test:e2e") + 1).join(" ");

test("0499 · checks.sh 에 develop 분기 'build 만'(SKIP_E2E=1) 이 없음", () => {
  const sh = fsRead(pathJoin(REPO, ".agents", "checks.sh"), "utf8");
  assert.doesNotMatch(sh, /SKIP_E2E=1/, "build 만 돌리는 가지가 남아 있음");
  assert.doesNotMatch(sh, /대상이 main 이 아니라 build 만/);
  assert.doesNotMatch(sh, /build 만 · e2e 없음/);
});

test("0499 · 대상 develop · 연결표 안 파일 → build + 고른 spec 만 실제로 돎 (넓은 화면 + 휴대폰)", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"], base: APP_BASE }));
  try {
    const r = sb.run({ ...DEVELOP_PR });
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm.slice(0, 5), ["typecheck", "lint", "test", "build", "test:e2e"], JSON.stringify(r.npm));
    const args = e2eArgs(r);
    assert.match(args, /back-to-top\.spec\.ts/, `고른 spec 이 인자에 있어야 함: ${args}`);
    assert.doesNotMatch(args, /home\.spec\.ts/, "연결표 밖 spec 이 섞이면 안 됨");
    assert.doesNotMatch(r.out, /test:e2e 건너뜀/);
    assert.match(args, /넓은 화면/, "넓은 화면 프로젝트");
    assert.match(args, /휴대폰/, "휴대폰 프로젝트");
  } finally {
    sb.done();
  }
});

test("0499 · 대상 develop · 연결표 밖 화면 파일 → 전체 e2e (spec 인자 없음)", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/bff/proxy.ts"], base: APP_BASE }));
  try {
    const r = sb.run({ ...DEVELOP_PR });
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm.slice(0, 5), ["typecheck", "lint", "test", "build", "test:e2e"], JSON.stringify(r.npm));
    assert.doesNotMatch(e2eArgs(r), /\.spec\.ts/, "전체이므로 spec 을 고르지 않음");
  } finally {
    sb.done();
  }
});

test("0499 · 대상 develop · 고르기 실패 → 전체 e2e (build 만으로 넘어가지 않음)", () => {
  const sb = sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"] }); // 연결표를 안 넣어 고르기가 실패
  try {
    const r = sb.run({ ...DEVELOP_PR });
    assert.equal(r.status, 0, r.out);
    assert.ok(r.npm.includes("build") && r.npm.includes("test:e2e"), JSON.stringify(r.npm));
    assert.doesNotMatch(e2eArgs(r), /\.spec\.ts/);
    assert.match(r.out, /고르기 실패/);
  } finally {
    sb.done();
  }
});

test("0499 · 대상 develop · 조용한 파일뿐이면 e2e 도 build 도 건너뜀 (none 은 그대로)", () => {
  const sb = withMap(sandbox({ changed: ["docs/a.md", ".agents/orchestration/team.md"], base: APP_BASE }));
  try {
    const r = sb.run({ ...DEVELOP_PR });
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm, ["typecheck", "lint", "test"]);
  } finally {
    sb.done();
  }
});

test("0499 · 대상 develop · 고른 spec 이 실패하면 게이트도 실패", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"], base: APP_BASE }));
  try {
    const r = sb.run({ ...DEVELOP_PR, FUNC_FAIL: "1" });
    assert.notEqual(r.status, 0, "고른 e2e 실패를 통과로 치면 안 됨");
  } finally {
    sb.done();
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0499 3단계 빈틈 — e2e 를 돌렸는데 JSON 보고서가 없으면 실패 (검사가 소리 없이 사라지지 않게) · 안 돌린 경우만 건너뜀
// 작업 0499 4단계 — CI PR 의 typecheck · lint · test 는 turbo --affected (기준은 PR 대상 브랜치) · 못 정하면 전부
//   [계약] checks.sh : CI(PR) 이고 기준(origin/<GITHUB_BASE_REF>)이 있고 얕은 저장소가 아니고 루트 파일이 안 바뀌었을 때만
//          npm run -s <typecheck|lint|test> -- --affected 로 부르고 TURBO_SCM_BASE 에 기준을 줌
//          로컬 · push · 기준 없음 · 루트 파일(package.json · package-lock.json · turbo.json · packages/config/tsconfig/**) 변경이면 지금처럼 전부
//          작업 기록 · 보호 파일 · 하네스 검사는 늘 전부
// ─────────────────────────────────────────────────────────────────────────────
test("0499 · e2e 를 돌렸는데 JSON 보고서가 없으면 게이트 실패 · 이유 줄", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"], base: APP_BASE }));
  try {
    const r = sb.run({ ...DEVELOP_PR, NO_REPORT: "1" });
    assert.notEqual(r.status, 0, r.out);
    assert.match(r.out, /보고서/);
    assert.doesNotMatch(r.out, /흔들림 판정 건너뜀/, "소리 없이 건너뛰면 안 됨");
  } finally {
    sb.done();
  }
});

test("0499 · e2e 를 안 돌린 경우(조용한 파일뿐)는 보고서가 없어도 통과", () => {
  const sb = withMap(sandbox({ changed: ["docs/a.md"], base: APP_BASE }));
  try {
    const r = sb.run({ ...DEVELOP_PR, NO_REPORT: "1" });
    assert.equal(r.status, 0, r.out);
  } finally {
    sb.done();
  }
});

test("0499 · 보고서에 격리 목록 밖 flaky 가 있으면 게이트 실패 · 없으면 통과", () => {
  const flakyReport = JSON.stringify({ suites: [{ specs: [{ title: "흔들", file: "e2e/zzz-not-listed.spec.ts", tests: [{ projectName: "넓은 화면", status: "flaky", results: [] }] }] }] });
  const sb = withMap(sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"], base: APP_BASE }));
  try {
    const bad = sb.run({ ...DEVELOP_PR, FAKE_REPORT: flakyReport });
    assert.notEqual(bad.status, 0, bad.out);
    assert.match(bad.out, /zzz-not-listed\.spec\.ts/);
    const ok = sb.run({ ...DEVELOP_PR });
    assert.equal(ok.status, 0, ok.out);
  } finally {
    sb.done();
  }
});

const AFFECTED = (task) => new RegExp(`${task} (?:-- )+--affected`);
function affectedSandbox(changed, { develop = true } = {}) {
  const sb = withMap(sandbox({ changed, base: APP_BASE }));
  if (develop) spawnSync("git", ["update-ref", "refs/remotes/origin/develop", "refs/remotes/origin/main"], { cwd: sb.root }); // CI 는 origin/develop 을 받아 둠
  return sb;
}

test("0499 · CI PR(대상 develop): typecheck · lint · test 가 --affected 로 · 기준은 origin/develop", () => {
  const sb = affectedSandbox(["apps/web/src/features/back-to-top/a.tsx"]);
  try {
    const r = sb.run({ ...DEVELOP_PR });
    assert.equal(r.status, 0, r.out);
    const joined = r.npm.join(" ");
    for (const task of ["typecheck", "lint", "test"]) assert.match(joined, AFFECTED(task), `${task} 가 --affected: ${joined}`);
    const bases = r.calls.filter((c) => c.startsWith("affected:"));
    assert.equal(bases.length, 3, JSON.stringify(r.calls));
    for (const b of bases) assert.match(b, /^affected:(origin\/develop|[0-9a-f]{7,40})$/, "기준을 TURBO_SCM_BASE 로");
  } finally {
    sb.done();
  }
});

test("0499 · 로컬 · push(main) 은 전부 (--affected 없음)", () => {
  const sb = affectedSandbox(["apps/web/src/features/back-to-top/a.tsx"]);
  try {
    for (const env of [{}, { CI: "true", GITHUB_EVENT_NAME: "push" }]) {
      const r = sb.run(env);
      assert.equal(r.status, 0, r.out);
      assert.doesNotMatch(r.npm.join(" "), /--affected/, JSON.stringify(env));
    }
  } finally {
    sb.done();
  }
});

test("0499 · 기준(origin/develop)을 못 찾으면 전부 (얕은 저장소 · 기준 브랜치 없음)", () => {
  const sb = affectedSandbox(["apps/web/src/features/back-to-top/a.tsx"], { develop: false });
  try {
    const r = sb.run({ ...DEVELOP_PR });
    assert.equal(r.status, 0, r.out);
    assert.doesNotMatch(r.npm.join(" "), /--affected/, "기준이 없는데 --affected 를 쓰면 전부 바뀐 것으로 보거나 틀림");
    assert.deepEqual(r.npm.slice(0, 3), ["typecheck", "lint", "test"]);
  } finally {
    sb.done();
  }
});

test("0499 · 루트 파일(package.json · package-lock.json · turbo.json · tsconfig 기준)이 바뀌면 전부", () => {
  for (const root of ["package.json", "package-lock.json", "turbo.json", "packages/config/tsconfig/base.json"]) {
    const sb = affectedSandbox(["apps/web/src/features/back-to-top/a.tsx", root]);
    try {
      const r = sb.run({ ...DEVELOP_PR });
      assert.equal(r.status, 0, r.out);
      assert.doesNotMatch(r.npm.join(" "), /--affected/, root);
    } finally {
      sb.done();
    }
  }
});

test("0499 · 작업 기록 · 보호 파일 · 하네스 검사는 --affected 와 상관없이 전부", () => {
  const sb = affectedSandbox(["apps/web/src/features/back-to-top/a.tsx"]);
  try {
    const r = sb.run({ ...DEVELOP_PR });
    for (const c of ["spec-check", "protected", "harness-test", "scope"]) assert.ok(r.calls.includes(c), `${c} 가 돎: ${JSON.stringify(r.calls)}`);
    const h = sb.run({ ...DEVELOP_PR }, ["--step", "harness"]);
    assert.ok(h.calls.includes("harness-test"), "--step harness 는 영향 패키지와 상관없이 하네스 전체");
    assert.doesNotMatch(h.npm.join(" "), /--affected/);
  } finally {
    sb.done();
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0499 5단계 — develop push 때 전체 e2e (운영 사이트) · 실패하면 텔레그램 · 막지 않음
//   [계약] .github/workflows/develop-e2e.yml : push develop · workflow_dispatch(pull_request 없음) · 같은 실행은 concurrency 로 앞 것 취소 ·
//          build + 전체 test:e2e(E2E_APPS=web · 고르기 없음) + flaky.mjs 판정 · 텔레그램 단계는 if: failure() · continue-on-error · 비밀값은 env 로만(echo · set -x 없음) ·
//          비밀값이 없으면 알림만 건너뜀 · 글은 e2e-failures.mjs 로(실패 spec 목록 · 실행 주소)
// ─────────────────────────────────────────────────────────────────────────────
const DEV_E2E = () => fsRead(pathJoin(REPO, ".github", "workflows", "develop-e2e.yml"), "utf8");
const stepOf = (yml, name) => {
  const parts = yml.split(/^ {6}- /m).slice(1);
  return parts.find((p) => p.includes(name)) ?? "";
};

test("0499 · develop-e2e.yml: develop push · 손으로 실행 · PR 에는 안 돎 · 앞 실행 취소", () => {
  const y = DEV_E2E();
  assert.match(y, /^on:\s*\n\s+push:\s*\n\s+branches: \[develop\]/m);
  assert.match(y, /workflow_dispatch:/);
  assert.doesNotMatch(y, /pull_request/);
  assert.match(y, /concurrency:[\s\S]*?cancel-in-progress: true/);
  assert.match(y, /permissions:\s*\n\s+contents: read/);
});

test("0499 · develop-e2e.yml: build + 운영 사이트 전체 e2e (고르기 없음) + 흔들림 판정", () => {
  const y = DEV_E2E();
  assert.match(y, /npm ci/);
  assert.match(y, /build/);
  assert.match(y, /test:e2e/);
  assert.match(y, /E2E_APPS: web/);
  assert.doesNotMatch(y, /e2e-select|SKIP_E2E|--grep/, "전체여야 함 — 고르지 않음");
  assert.match(y, /flaky\.mjs/);
  assert.match(y, /fetch-depth|actions\/checkout@v4/);
});

test("0499 · develop-e2e.yml: 텔레그램은 실패일 때만 · 막지 않음 · 비밀값은 env 로만 · 로그에 안 찍음 · 없으면 건너뜀", () => {
  const y = DEV_E2E();
  const step = stepOf(y, "텔레그램");
  assert.ok(step, "텔레그램 단계");
  assert.match(step, /if: \$?\{?\{?\s*failure\(\)/, "실패일 때만");
  assert.match(step, /continue-on-error: true/);
  assert.match(step, /TELEGRAM_BOT_TOKEN: \$\{\{ secrets\.TELEGRAM_BOT_TOKEN \}\}/);
  assert.match(step, /TELEGRAM_CHAT_ID: \$\{\{ secrets\.TELEGRAM_CHAT_ID \}\}/);
  assert.match(step, /e2e-failures\.mjs/, "실패 spec 목록 글");
  assert.match(step, /github\.run_id/, "실행 주소");
  assert.match(step, /\[ -z "\$TELEGRAM_BOT_TOKEN" \]/, "비밀값 없으면 건너뜀");
  assert.doesNotMatch(y, /echo[^\n]*TELEGRAM_(BOT_TOKEN|CHAT_ID)/, "비밀값을 찍지 않음");
  assert.doesNotMatch(y, /set -x|set -o xtrace/);
  const runLines = y.split("\n").filter((l) => !/^\s+TELEGRAM_(BOT_TOKEN|CHAT_ID):/.test(l));
  assert.doesNotMatch(runLines.join("\n").replace(/^\s*#.*$/gm, ""), /\$\{\{ secrets\.TELEGRAM/, "비밀값은 env 줄에서만 씀");
});

test("0499 · develop-e2e.yml 은 보호 파일 (사람 승인 필요)", () => {
  const list = readList(pathJoin(REPO, ".agents", "protected.txt"));
  assert.ok(matchesAny(".github/workflows/develop-e2e.yml", list));
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0499 8단계 — 전체 e2e 를 4조각으로 나눠 동시에 (develop-e2e.yml · checks.yml 의 main 대상 전체 e2e)
//   [계약] 조각 작업: matrix shard [1, 2, 3, 4] · fail-fast: false · test:e2e 에 --shard=<번호>/4 · --reporter=blob ·
//          조각마다 blob 보고서를 upload-artifact (blob-report-<번호>) · 한 조각이 실패해도 나머지는 끝까지
//          합치는 작업: if: always() · download-artifact · playwright merge-reports(json) · shards-check.mjs(조각 수 · 합친 결과) · flaky.mjs 판정
//          develop-e2e: 합치는 작업이 실패하면 텔레그램 · gate(checks.yml): 합치는 작업(e2e-merge)을 needs 에 넣어 합친 결과로 판정
//          develop PR 의 고른 spec 은 나누지 않음
// ─────────────────────────────────────────────────────────────────────────────
const WF = (name) => fsRead(pathJoin(REPO, ".github", "workflows", name), "utf8");
const shardRules = (y, label) => {
  assert.match(y, /shard: \[1, 2, 3, 4\]/, `${label}: 4조각`);
  assert.match(y, /fail-fast: false/, `${label}: 한 조각 실패가 다른 조각을 멈추지 않음`);
  assert.match(y, /--shard=\$\{\{ matrix\.shard \}\}\/4/, `${label}: --shard=번호/4`);
  assert.match(y, /--reporter=blob/, `${label}: blob 보고서`);
  assert.match(y, /actions\/upload-artifact@/, `${label}: 조각 보고서 올림`);
  assert.match(y, /blob-report-\$\{\{ matrix\.shard \}\}/, `${label}: 조각마다 이름이 다른 보고서`);
  assert.match(y, /actions\/download-artifact@/, `${label}: 합치는 쪽이 내려받음`);
  assert.match(y, /merge-reports/, `${label}: merge-reports`);
  assert.match(y, /shards-check\.mjs/, `${label}: 조각 수 · 합친 결과 확인`);
  assert.match(y, /if: \$?\{?\{?\s*always\(\)/, `${label}: 합치는 작업은 조각이 실패해도 돎`);
  assert.match(y, /flaky\.mjs/, `${label}: 합친 결과로 흔들림 판정`);
};

test("0499 · develop-e2e.yml: 4조각 + 합치기 · 앞 규칙(push develop · 취소 · 텔레그램) 그대로", () => {
  const y = WF("develop-e2e.yml");
  shardRules(y, "develop-e2e");
  assert.match(y, /branches: \[develop\]/);
  assert.match(y, /workflow_dispatch:/);
  assert.match(y, /concurrency:[\s\S]*?cancel-in-progress: true/);
  assert.match(y, /E2E_APPS: web/);
  assert.match(stepOf(y, "텔레그램"), /if: \$?\{?\{?\s*failure\(\)/);
});

test("0499 · develop-e2e.yml: 합친 보고서로 알림 글을 만들고 · 조각 결과가 빠지면 실패", () => {
  const y = WF("develop-e2e.yml");
  assert.match(y, /needs: \[?e2e\]?/, "합치는 작업은 조각 작업 뒤");
  assert.match(y, /needs\.e2e\.result|shards-check\.mjs[^\n]*4/, "조각 작업 결과 또는 조각 수 4 를 판정에 씀");
  assert.match(y, /e2e-failures\.mjs/);
});

test("0499 · checks.yml: main 대상 전체 e2e 도 4조각 + 합치기 · gate 는 합친 결과(e2e-merge)를 needs 에", () => {
  const y = WF("checks.yml");
  shardRules(y, "checks");
  const gate = y.slice(y.search(/^ {2}gate:/m));
  assert.match(gate, /needs: \[[^\]]*e2e-merge[^\]]*\]/, "gate 가 합친 결과를 기다림");
  assert.match(y, /^ {2}e2e-merge:/m);
  assert.match(y, /^ {2}e2e-shard:/m);
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0244 — develop 흐름 · 대상 브랜치별 e2e 고르기
//
// [계약] e2e-select.mjs (builder 가 만듦 · 이름 · 반환 모양을 바꾸려면 이 테스트 머리부터 고친다)
//   export function selectE2e(files, { target, map })
//     files  : 저장소 루트 기준 바뀐 파일 경로 배열
//     target : PR 이 들어가는 브랜치 이름 — "main" 이면 full · 그 밖(develop 등)은 develop 규칙
//     map    : .agents/e2e-map.json 을 읽은 객체 { "경로 접두어": ["spec 파일 이름"], "smoke": ["spec 파일 이름"] }
//   반환 { mode, specs, projects, warn? }
//     mode "none"     : 조용한 파일뿐(e2eNeeded 가 false) — specs [] · projects []
//     mode "full"     : 대상 main — specs [](= 전부) · projects ["넓은 화면", "휴대폰"]
//     mode "selected" : 대상 develop — 연결표로 고른 spec(중복 없이 · 이름순) · projects ["넓은 화면"]
//     mode "smoke"    : 대상 develop 인데 연결표 밖 파일이 있음 — specs = smoke 목록 ∪ 연결표로 고른 spec(이름순) · projects ["넓은 화면"] · warn = 연결표 밖 파일 이름을 담은 한 줄
//     warn 은 smoke 일 때만 있음 (다른 모드는 warn 없음 · undefined)
//   규칙: 파일마다 "가장 긴 접두어" 하나가 이긴다(짧은 접두어 spec 이 섞이지 않음) · 접두어는 문자열 앞부분(startsWith) ·
//        apps/web/e2e/<이름>.spec.ts 가 바뀌면 그 spec 자신을 고름 · 조용한 파일은 건너뜀 · "smoke" 키는 접두어가 아님
//   CLI: node .agents/scripts/e2e-select.mjs — 바뀐 파일(changedFiles) · 대상 브랜치(GITHUB_BASE_REF 없으면 develop)로 위 결과를 JSON 한 줄로 찍음
// [계약] lib.mjs baseRef(cwd = ROOT, env = process.env)
//   CI(PR)에서 GITHUB_BASE_REF 가 있으면 origin/$GITHUB_BASE_REF 와의 갈림점 · 없으면(로컬) origin/develop → origin/main 순서로 첫 갈림점
// [계약] e2e-needed.mjs — rigs/ 도 조용한 파일(폴더 경계까지 맞아야 함)
// ─────────────────────────────────────────────────────────────────────────────
const WIDE = "넓은 화면";
const PHONE = "휴대폰";
// 어드민 브랜치에는 apps/web 이 없음 — 웹 파일을 읽는 검사만 건너뜀 (작업 0485)
const NO_WEB = fsExists(pathJoin(REPO, "apps", "web")) ? false : "apps/web 없음 (어드민 브랜치)";
const E2E_DIR = pathJoin(REPO, "apps", "web", "e2e");
const ADMIN_E2E_DIR = pathJoin(REPO, "apps", "admin", "e2e"); // 작업 0312 — 어드민 e2e 는 어드민 앱에
const ALL_SPECS = () => [...list(E2E_DIR), ...list(ADMIN_E2E_DIR)];
const REAL_MAP = () => JSON.parse(fsRead(pathJoin(REPO, ".agents", "e2e-map.json"), "utf8"));
const FAKE_MAP = {
  smoke: ["home.spec.ts", "prices-redesign.spec.ts"],
  "apps/web/src/features/home/": ["home.spec.ts", "home-bars.spec.ts"],
  "apps/web/src/features/travel-price/": ["prices-redesign.spec.ts", "flights-chart.spec.ts"],
  "apps/web/src/features/travel-price/components/flights-": ["flights-chart.spec.ts"],
  "packages/ui/src/": ["common-design.spec.ts"],
};

test("연결표: e2e/*.spec.ts 가 모두 연결표에 있고, 표의 spec · smoke 는 모두 실제 파일 (작업 0244)", { skip: NO_WEB }, () => {
  const map = REAL_MAP();
  const specs = ALL_SPECS().filter((f) => f.endsWith(".spec.ts"));
  assert.ok(specs.length >= 45, `spec 파일이 ${specs.length}개뿐 — 위치가 바뀐 건 아닌지`);
  const listed = new Set(Object.values(map).flat());
  assert.deepEqual(specs.filter((f) => !listed.has(f)), [], "연결표에 없는 spec — 새 spec 은 연결표 한 줄까지가 작업");
  assert.deepEqual([...listed].filter((f) => !specs.includes(f)), [], "연결표에 있는데 파일이 없는 spec 이름");
});

test("연결표: smoke 는 주요 확인 몇 개(3 ~ 8개) · 경로 접두어는 실제 있는 경로 · spec 목록은 비어 있지 않음 (작업 0244)", { skip: NO_WEB }, () => {
  const map = REAL_MAP();
  assert.ok(Array.isArray(map.smoke) && map.smoke.length >= 3 && map.smoke.length <= 8, `smoke ${map.smoke?.length}개`);
  assert.equal(new Set(map.smoke).size, map.smoke.length, "smoke 에 같은 spec 이 두 번");
  for (const [prefix, specs] of Object.entries(map)) {
    assert.ok(Array.isArray(specs) && specs.length > 0, `${prefix}: spec 목록이 비어 있음`);
    assert.equal(new Set(specs).size, specs.length, `${prefix}: 같은 spec 이 두 번`);
    if (prefix === "smoke") continue;
    const dir = prefix.endsWith("/") ? prefix : pathDirname(prefix);
    const names = list(pathJoin(REPO, dir));
    const ok = prefix.endsWith("/") ? names.length > 0 : names.some((n) => `${dir}/${n}`.startsWith(prefix));
    assert.ok(ok, `${prefix}: 이런 경로가 저장소에 없음`);
  }
});

test("연결표: 주요 화면(홈 · 환율 · 여행 물가 · 여행 타이밍 · 직구 계산)이 기능 폴더에 연결됨 (작업 0244)", () => {
  const map = REAL_MAP();
  for (const prefix of ["apps/web/src/features/home/", "apps/web/src/features/currencies/", "apps/web/src/features/prices/", "apps/web/src/features/flights/", "apps/web/src/features/import-calc/", "packages/ui/src/"]) {
    assert.ok(map[prefix]?.length > 0, `${prefix} 가 연결표에 없음`);
  }
});

test("고르기: 대상 main 은 전체 · 두 프로젝트 (연결표를 보지 않음) (작업 0244)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const r = selectE2e(["apps/web/src/features/home/components/a.tsx"], { target: "main", map: FAKE_MAP });
  assert.deepEqual(r, { mode: "full", specs: [], projects: [WIDE, PHONE] });
  assert.equal(selectE2e(["apps/api/src/index.ts"], { target: "main", map: FAKE_MAP }).mode, "full");
});

test("main 은 운영만: 게이트가 main 대상 PR · main push 에서 E2E_APPS=web 으로 어드민 e2e 를 뺌 (작업 0409)", async () => {
  const { readFileSync } = await import("node:fs");
  const sh = readFileSync(new URL("../checks.sh", import.meta.url), "utf8");
  assert.match(sh, /GITHUB_REF:-\}" = "refs\/heads\/main" \]; then export E2E_APPS=web; fi/, "main push 에서 운영만");
  assert.match(sh, /"\$GITHUB_BASE_REF" = "main" \]; then\s+# main 은 운영[^\n]*\n\s+export E2E_APPS=web/, "main 대상 PR 에서 운영만");
  const wf = readFileSync(new URL("../../.github/workflows/admin-e2e.yml", import.meta.url), "utf8");
  assert.match(wf, /branches: \[admin\]/, "어드민 e2e 는 admin 브랜치 push 에서");
  assert.match(wf, /E2E_APPS: admin/, "어드민 e2e 는 어드민만");
});

test("e2e 실행기: E2E_APPS 에 없는 앱 이름이면 아무것도 돌리지 않고 실패 (작업 0409)", async () => {
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, [new URL("../../scripts/e2e.mjs", import.meta.url).pathname, "--list"], { env: { ...process.env, E2E_APPS: "nope" }, encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /E2E_APPS 에 없는 앱: nope/);
});

test("고르기: 조용한 파일뿐이면 대상이 무엇이든 none (rigs 포함) (작업 0244)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const quiet = [".agents/e2e-map.json", "docs/a.md", "README.md", "apps/api/data/x.json", "rigs/hav/rig.template.yaml"];
  for (const target of ["main", "develop"]) {
    assert.deepEqual(selectE2e(quiet, { target, map: FAKE_MAP }), { mode: "none", specs: [], projects: [] }, target);
    assert.equal(selectE2e([], { target, map: FAKE_MAP }).mode, "none", `${target} · 빈 목록`);
  }
});

test("고르기: 대상 develop 은 연결표 spec 만 · 넓은 화면 + 휴대폰 (중복 없이 이름순) (작업 0244 · 0499)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const r = selectE2e(["apps/web/src/features/home/components/a.tsx", "apps/web/src/features/home/lib/b.ts", "docs/x.md"], { target: "develop", map: FAKE_MAP });
  assert.deepEqual(r, { mode: "selected", specs: ["home-bars.spec.ts", "home.spec.ts"], projects: [WIDE, PHONE] });
  assert.equal("warn" in r, false, "연결표 안이면 경고 없음");
  const two = selectE2e(["packages/ui/src/a.tsx", "apps/web/src/features/home/a.ts"], { target: "develop", map: FAKE_MAP });
  assert.deepEqual(two.specs, ["common-design.spec.ts", "home-bars.spec.ts", "home.spec.ts"]);
});

test("고르기: 파일마다 가장 긴 접두어가 이김 — 짧은 접두어의 spec 이 섞이지 않음 (작업 0244)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const fine = selectE2e(["apps/web/src/features/travel-price/components/flights-graph.tsx"], { target: "develop", map: FAKE_MAP });
  assert.deepEqual(fine.specs, ["flights-chart.spec.ts"]);
  const broad = selectE2e(["apps/web/src/features/travel-price/lib/x.ts"], { target: "develop", map: FAKE_MAP });
  assert.deepEqual(broad.specs, ["flights-chart.spec.ts", "prices-redesign.spec.ts"]);
});

test("고르기: spec 파일 자신이 바뀌면 그 spec 을 고름 · 지원 파일(helpers 등)은 연결표 밖 (작업 0244)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const own = selectE2e(["apps/web/e2e/pages.spec.ts"], { target: "develop", map: FAKE_MAP });
  assert.deepEqual(own, { mode: "selected", specs: ["pages.spec.ts"], projects: [WIDE, PHONE] });
  const helper = selectE2e(["apps/web/e2e/helpers.ts"], { target: "develop", map: FAKE_MAP });
  assert.equal(helper.mode, "full", "연결표 밖이면 전체 (작업 0499)");
});

test("고르기: 연결표 밖 화면 파일이 있으면 전체 (smoke 로 줄이지 않음) · 두 프로젝트 (작업 0499)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const out = selectE2e(["apps/web/src/features/newthing/a.tsx"], { target: "develop", map: FAKE_MAP });
  assert.equal(out.mode, "full");
  assert.deepEqual(out.specs, [], "전체 = specs 비어 있음");
  assert.deepEqual(out.projects, [WIDE, PHONE]);
  const mixed = selectE2e(["apps/web/src/features/newthing/a.tsx", "apps/web/src/features/home/a.ts", "docs/a.md"], { target: "develop", map: FAKE_MAP });
  assert.equal(mixed.mode, "full", "연결표 안 파일이 섞여도 하나라도 밖이면 전체");
  assert.equal(selectE2e([".github/workflows/checks.yml"], { target: "develop", map: FAKE_MAP }).mode, "full", "워크플로도 연결표 밖");
});

test("고르기: 접두어는 문자열 앞부분이라 비슷한 이름에 속지 않음 (작업 0244)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  assert.equal(selectE2e(["apps/web/src/features/home-extra/a.tsx"], { target: "develop", map: FAKE_MAP }).mode, "full");
  assert.equal(selectE2e(["xapps/web/src/features/home/a.tsx"], { target: "develop", map: FAKE_MAP }).mode, "full");
});

test("고르기: 진짜 연결표로 — 홈 · 타이밍 파일은 맞는 spec 만 · 넓은 화면 + 휴대폰 (작업 0244 · 0499)", { skip: NO_WEB }, async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const map = REAL_MAP();
  const home = selectE2e(["apps/web/src/features/home/components/flap-board.tsx"], { target: "develop", map });
  assert.equal(home.mode, "selected");
  assert.ok(home.specs.includes("home.spec.ts"));
  assert.deepEqual(home.projects, [WIDE, PHONE]);
  const flights = selectE2e(["apps/web/src/features/flights/graph/flights-graph.tsx"], { target: "develop", map });
  assert.ok(flights.specs.includes("flights-chart.spec.ts") && !flights.specs.includes("prices-route.spec.ts"));
  const ui = selectE2e(["packages/ui/src/components/text/a.tsx"], { target: "develop", map });
  assert.equal(ui.mode, "selected", "공용 UI 는 연결표 안 — 경고 없이 공용 spec");
  for (const s of [...home.specs, ...flights.specs, ...ui.specs]) assert.ok(ALL_SPECS().includes(s), `${s} 파일 없음`);
});

// baseRef — 진짜 git 저장소를 만들어 확인 (origin/main ← origin/develop ← task 브랜치)
function gitRepo() {
  const root = mkdtempSync(pathJoin(tmpdir(), "hav-base-"));
  const g = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8" }).stdout.trim();
  const commit = (name) => { writeFileSync(pathJoin(root, name), name); g("add", "-A"); g("commit", "-q", "-m", name); return g("rev-parse", "HEAD"); };
  g("init", "-q", "-b", "main");
  g("config", "user.email", "t@t");
  g("config", "user.name", "t");
  const m0 = commit("m0");
  g("update-ref", "refs/remotes/origin/main", m0);
  g("checkout", "-q", "-b", "develop");
  const d1 = commit("d1");
  g("update-ref", "refs/remotes/origin/develop", d1);
  g("checkout", "-q", "-b", "task/x");
  commit("t1");
  return { root, m0, d1, g, done: () => rmSync(root, { recursive: true, force: true }) };
}

test("baseRef: 로컬은 origin/develop 갈림점 (develop 에서 딴 작업 브랜치) (작업 0244)", async () => {
  const { baseRef } = await import("./lib.mjs");
  const r = gitRepo();
  try {
    assert.equal(baseRef(r.root, {}), r.d1);
  } finally { r.done(); }
});

test("baseRef: 로컬에 origin/develop 이 없으면 origin/main 갈림점 (작업 0244)", async () => {
  const { baseRef } = await import("./lib.mjs");
  const r = gitRepo();
  try {
    r.g("update-ref", "-d", "refs/remotes/origin/develop");
    assert.equal(baseRef(r.root, {}), r.m0);
  } finally { r.done(); }
});

test("baseRef: CI(PR)는 GITHUB_BASE_REF 를 따름 — main 이면 main 갈림점 · develop 이면 develop 갈림점 (작업 0244)", async () => {
  const { baseRef } = await import("./lib.mjs");
  const r = gitRepo();
  try {
    assert.equal(baseRef(r.root, { GITHUB_BASE_REF: "main" }), r.m0, "대상 main 인데 develop 갈림점을 쓰면 develop 에만 있는 변경이 빠짐");
    assert.equal(baseRef(r.root, { GITHUB_BASE_REF: "develop" }), r.d1);
    assert.equal(baseRef(r.root, { GITHUB_BASE_REF: "" }), r.d1, "빈 값은 로컬 규칙");
  } finally { r.done(); }
});

test("baseRef: GITHUB_BASE_REF 가 가리키는 origin 브랜치가 없으면 로컬 규칙으로 (죽지 않음) (작업 0244)", async () => {
  const { baseRef } = await import("./lib.mjs");
  const r = gitRepo();
  try {
    assert.equal(baseRef(r.root, { GITHUB_BASE_REF: "nope" }), r.d1);
  } finally { r.done(); }
});

test("changedFiles: 대상 main 이면 develop 에만 있던 변경도 바뀐 파일에 포함 (작업 0244)", async () => {
  const { changedFiles } = await import("./lib.mjs");
  const r = gitRepo();
  try {
    assert.deepEqual(changedFiles(r.root, {}), ["t1"], "로컬 · develop 기준");
    assert.deepEqual(changedFiles(r.root, { GITHUB_BASE_REF: "main" }), ["d1", "t1"], "대상 main 기준");
  } finally { r.done(); }
});

test("baseRef: CI(push)는 푸시 직전 커밋(before)과 비교 — main 이 develop 과 갈라져도 예전 보호 파일이 잡히지 않음 (작업 0434)", async () => {
  const { baseRef, changedFiles } = await import("./lib.mjs");
  const r = gitRepo();
  try {
    // main 을 골라 반영: main 에 develop 과 다른 커밋 m1(보호 파일 반영) → 이번 푸시 m2
    r.g("checkout", "-q", "main");
    writeFileSync(pathJoin(r.root, "m1"), "m1"); r.g("add", "-A"); r.g("commit", "-q", "-m", "m1");
    const m1 = r.g("rev-parse", "HEAD");
    writeFileSync(pathJoin(r.root, "m2"), "m2"); r.g("add", "-A"); r.g("commit", "-q", "-m", "m2");
    r.g("checkout", "-q", "--detach", "HEAD"); // CI 는 브랜치 이름 없이 받음
    const ev = pathJoin(r.root, ".git", "event.json");
    writeFileSync(ev, JSON.stringify({ before: m1 }));
    const env = { GITHUB_EVENT_NAME: "push", GITHUB_EVENT_PATH: ev };
    assert.equal(baseRef(r.root, env), m1);
    assert.deepEqual(changedFiles(r.root, env), ["m2"], "이번 푸시 파일만");
    assert.deepEqual(changedFiles(r.root, {}), ["m1", "m2"], "before 없으면 예전 규칙(develop 갈림점) — 고치기 전 실패 재현");
    writeFileSync(ev, JSON.stringify({ before: "0".repeat(40) }));
    assert.equal(baseRef(r.root, env), r.m0, "새 브랜치(0000)는 예전 규칙");
    writeFileSync(ev, JSON.stringify({ before: "a".repeat(40) }));
    assert.equal(baseRef(r.root, env), r.m0, "저장소에 없는 커밋은 예전 규칙");
    assert.equal(baseRef(r.root, { ...env, GITHUB_EVENT_NAME: "pull_request" }), r.m0, "PR 은 그대로");
  } finally { r.done(); }
});

test("e2e 필요 판정: rigs/ 는 조용한 파일 — 폴더 경계까지 맞아야 함 (작업 0244)", async () => {
  const { e2eNeeded } = await import("./e2e-needed.mjs");
  assert.equal(e2eNeeded(["rigs/hav/rig.template.yaml"]), false);
  assert.equal(e2eNeeded(["rigs/hav/seats/test.yaml", "docs/a.md"]), false);
  assert.equal(e2eNeeded(["rigsx/a.ts"]), true);
  assert.equal(e2eNeeded(["apps/web/rigs/a.ts"]), true, "맨 앞 rigs/ 만");
  assert.equal(e2eNeeded(["rigs/a.yaml", "apps/web/src/a.tsx"]), true, "화면 파일과 섞이면 true");
});

test("고르기: 연결표 안 기능 파일 + 연결표 밖 공용 파일이 같이 바뀌면 전체 (smoke 로 줄이지 않음) (작업 0244 · 0499)", async () => {
  const { selectE2e } = await import("./e2e-select.mjs");
  const files = ["apps/web/src/features/flights/graph/flights-graph.tsx", "apps/web/src/bff/proxy.ts"]; // 뒤 파일은 진짜 연결표에 없는 공용 파일
  const map = REAL_MAP();
  assert.ok(!Object.keys(map).some((p) => files[1].startsWith(p)), "시험 전제: 이 파일은 연결표 밖이어야 함 (연결표에 넣었다면 다른 연결표 밖 파일로 바꿀 것)");
  const r = selectE2e(files, { target: "develop", map });
  assert.equal(r.mode, "full");
  assert.deepEqual(r.specs, []);
  assert.deepEqual(r.projects, [WIDE, PHONE]);
  assert.equal(r.warn, undefined, "smoke 경고는 더는 없음");
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0246 — 디자인 PR 판정 · 게이트 (테스트 먼저 · design-pr.mjs · checks.sh 구현 전에는 FAIL 이 정상)
//
// [계약] design-pr.mjs (builder 가 만듦 · 이름 · 반환 모양을 바꾸려면 이 테스트 머리부터 고친다)
//   export function designPr(files, { labels, target })
//     files  : 저장소 루트 기준 바뀐 파일 경로 배열
//     labels : PR 라벨 이름 배열 ("design" 이 있어야 디자인 PR 후보)
//     target : PR 이 들어가는 브랜치 이름 ("main" 이면 하루 마무리 · 같은 규칙 — 그 구간 바뀐 파일이 모두 허용 목록 안인지)
//   반환 { design: boolean, reason: string, warn?: string, offending?: string[] }
//     라벨 없음 → design false (reason 에 이유 · warn 없음)
//     라벨 있음 + 파일이 모두 허용 목록(화면 쪽) 안 → design true
//     라벨 있음 + 밖 파일이 하나라도 → design false · warn 에 "design 라벨인데 이 파일이 섞였다" 와 밖 파일 이름 · offending 에 밖 파일 목록
//     빈 파일 목록 → design false (가려내지 못하면 평소 규칙)
//   허용 목록 방식: 목록에 없으면 평소 PR (lib · hooks · api · shared · 설정 · 하네스 · 워크플로 · 보호 파일 AGENTS.md · CLAUDE.md 는 밖)
//   export function readLabels(eventPath)  — GITHUB_EVENT_PATH 의 pull_request.labels[].name 배열 · 경로 없음 · 파일 없음 · 깨진 JSON · 라벨 칸 없음은 모두 []
//   CLI: node .agents/scripts/design-pr.mjs → 바뀐 파일(changedFiles) · 라벨(GITHUB_EVENT_PATH) · 대상(GITHUB_BASE_REF)로 위 결과를 JSON 한 줄로
// [계약] checks.sh — CI(PR)에서 design-pr 결과로
//   디자인 PR: test · test:e2e 를 두 번씩 돎 — 막는 호출(@design 제외: 인자에 invert 또는 (?! 가 있음) · 막지 않는 호출(인자에 @design · invert 없음)
//             막지 않는 호출이 실패해도 결과 PASS · 로그에 "막지 않음" 묶음 · 막는 호출(기능)이 실패하면 FAIL
//   결과 줄: "디자인 PR: 예 · 디자인 테스트 실패 N개(막지 않음)" / "디자인 PR: 아니오(이유)"
//   평소 PR · 라벨 읽기 실패 · 로컬: 지금 그대로(@design 인자를 쓰지 않음 · 한 번만 돎)
// ─────────────────────────────────────────────────────────────────────────────
const DESIGN_FILES = [
  "apps/web/src/features/home/components/hero-section.tsx",
  "apps/web/src/features/import-calc/components/calc-page.tsx",
  "packages/ui/src/components/flap/flap-board.tsx",
  "packages/ui/src/tokens.css",
  "apps/web/src/features/travel-price/components/airfare-calendar.css",
  "apps/web/src/app/calc/page.tsx",
  "apps/web/e2e/home.spec.ts",
  "apps/web/e2e-responsive/x.spec.ts",
  "apps/web/src/shared/calc-blue.test.ts",
  "apps/web/src/features/home/components/ticket.test.tsx",
  ".agents/specs/0246-x/plan.md",
  "docs/design-tests-pending.md",
  "README.md",
];

test("디자인 PR 판정: 평소 PR — 라벨 없음이면 파일이 화면 쪽뿐이어도 평소 (작업 0246)", async () => {
  const { designPr } = await import("./design-pr.mjs");
  const r = designPr(DESIGN_FILES, { labels: [], target: "develop" });
  assert.equal(r.design, false);
  assert.equal(typeof r.reason, "string");
  assert.ok(r.reason.length > 0, "이유가 비어 있지 않음");
  assert.equal(r.warn, undefined, "라벨이 없으면 경고도 없음");
  assert.equal(designPr(DESIGN_FILES, { labels: ["harness-approved"], target: "develop" }).design, false, "다른 라벨은 design 이 아님");
});

test("디자인 PR 판정: 디자인 PR — design 라벨 + 화면 쪽 파일(부품 · 스타일 · 화면 코드 · 테스트 · 작업 기록 · 문서)뿐 (작업 0246)", async () => {
  const { designPr } = await import("./design-pr.mjs");
  const r = designPr(DESIGN_FILES, { labels: ["design"], target: "develop" });
  assert.equal(r.design, true, JSON.stringify(r));
  assert.equal(r.warn, undefined);
  assert.equal(designPr(["apps/web/src/features/home/components/ticket.tsx"], { labels: ["x", "design"], target: "develop" }).design, true, "라벨이 여럿이어도 design 이 있으면");
});

test("디자인 PR 판정: 하루 마무리(대상 main) — 그날 디자인뿐이면 디자인 PR (작업 0246)", async () => {
  const { designPr } = await import("./design-pr.mjs");
  assert.equal(designPr(DESIGN_FILES, { labels: ["design"], target: "main" }).design, true);
});

test("디자인 PR 판정: 하루 마무리(대상 main) — 평소 파일이 섞이면 평소 + 경고 (작업 0246)", async () => {
  const { designPr } = await import("./design-pr.mjs");
  const r = designPr([...DESIGN_FILES, "apps/web/src/features/home/lib/rank.ts"], { labels: ["design"], target: "main" });
  assert.equal(r.design, false);
  assert.deepEqual(r.offending, ["apps/web/src/features/home/lib/rank.ts"]);
  assert.match(r.warn ?? "", /design 라벨인데 이 파일이 섞였다/);
});

test("디자인 PR 판정: 라벨 있음 + 밖 파일 → 평소 + 경고 (밖 파일 이름이 경고에 들어감) (작업 0246)", async () => {
  const { designPr } = await import("./design-pr.mjs");
  const outside = [
    "apps/web/src/features/home/lib/rank.ts",
    "apps/web/src/features/home/hooks/use-trip.ts",
    "apps/api/src/index.ts",
    "packages/shared/src/index.ts",
    ".github/workflows/checks.yml",
    ".agents/checks.sh",
    ".agents/scripts/lib.mjs",
    "package.json",
    "AGENTS.md",
    "CLAUDE.md",
  ];
  for (const f of outside) {
    const r = designPr(["apps/web/src/features/home/components/ticket.tsx", f], { labels: ["design"], target: "develop" });
    assert.equal(r.design, false, `${f} 는 화면 쪽이 아님`);
    assert.deepEqual(r.offending, [f], f);
    assert.ok((r.warn ?? "").includes(f), `경고에 ${f} 이름이 들어감`);
    assert.match(r.warn ?? "", /design 라벨인데/);
  }
});

test("디자인 PR 판정: 허용 목록 방식 — 화면 부품(.tsx) 밖 · 비슷한 이름의 폴더는 속지 않음 (작업 0246 · 0312 하위 도메인 폴더)", async () => {
  const { designPr } = await import("./design-pr.mjs");
  for (const f of [
    "apps/web/src/features/home/today/today-view.ts",
    "apps/web/src/features/home/today/use-picked.ts",
    "apps/admin/src/features/geo/common/geo-view.ts",
    "apps/web/src/featuresx/a.tsx",
    "apps/web/src/lib/a.ts",
    "packages/ui/src/hooks/a.ts",
    "apps/web/next.config.ts",
    "apps/web/src/app/api/route.ts",
  ]) {
    assert.equal(designPr([f], { labels: ["design"], target: "develop" }).design, false, f);
  }
});

test("디자인 PR 판정: 빈 파일 목록은 평소 — 가려내지 못하면 막는 쪽 (작업 0246)", async () => {
  const { designPr } = await import("./design-pr.mjs");
  assert.equal(designPr([], { labels: ["design"], target: "develop" }).design, false);
});

test("디자인 PR 판정: 라벨 읽기 — 경로 없음 · 파일 없음 · 깨진 JSON · 라벨 칸 없음은 빈 목록, 있으면 이름만 (작업 0246)", async () => {
  const { readLabels } = await import("./design-pr.mjs");
  const dir = mkdtempSync(pathJoin(tmpdir(), "hav-ev-"));
  try {
    const ok = pathJoin(dir, "ok.json");
    writeFileSync(ok, JSON.stringify({ pull_request: { labels: [{ name: "design" }, { name: "harness-approved" }] } }));
    assert.deepEqual(readLabels(ok), ["design", "harness-approved"]);
    const broken = pathJoin(dir, "broken.json");
    writeFileSync(broken, "{ 깨진");
    const noLabels = pathJoin(dir, "nolabels.json");
    writeFileSync(noLabels, JSON.stringify({ pull_request: {} }));
    const push = pathJoin(dir, "push.json");
    writeFileSync(push, JSON.stringify({ ref: "refs/heads/main" }));
    for (const p of [undefined, "", pathJoin(dir, "없음.json"), broken, noLabels, push]) assert.deepEqual(readLabels(p), [], String(p));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// 게이트 — 모래판에서 checks.sh 를 가짜 npm 으로 돌려 봄
function eventFile(labels) {
  const dir = mkdtempSync(pathJoin(tmpdir(), "hav-ev-"));
  const file = pathJoin(dir, "event.json");
  writeFileSync(file, JSON.stringify({ pull_request: { labels: labels.map((name) => ({ name })) } }));
  return { file, done: () => rmSync(dir, { recursive: true, force: true }) };
}
const designCalls = (npm) => npm.filter((c) => c.includes("@design"));
function gate(changed, { labels = ["design"], target = "main", env = {} } = {}) {
  const sb = sandbox({ changed });
  const ev = eventFile(labels);
  try {
    return { ...sb.run({ ...CI_PR, GITHUB_BASE_REF: target, GITHUB_EVENT_PATH: ev.file, ...env }), changed };
  } finally {
    sb.done();
    ev.done();
  }
}
const SCREEN = ["apps/web/src/features/home/components/ticket.tsx", "apps/web/e2e/home.spec.ts"];

test("게이트: 디자인 PR 에서 @design 실패는 막지 않음 — 결과 PASS · 로그에 막지 않음 묶음 · 판정 줄 (작업 0246)", () => {
  const r = gate(SCREEN, { env: { DESIGN_FAIL: "1" } });
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /디자인 PR: 예/);
  assert.match(r.out, /디자인 테스트 실패 \d+개/);
  assert.match(r.out, /막지 않음/);
  assert.ok(designCalls(r.npm).length >= 1, `@design 호출이 있음: ${r.npm}`);
});

test("게이트: 디자인 PR 에서 기능 테스트 실패는 FAIL — 막지 않는 묶음이 가리지 않음 (작업 0246)", () => {
  const r = gate(SCREEN, { env: { FUNC_FAIL: "1" } });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /FAIL/);
  const both = gate(SCREEN, { env: { FUNC_FAIL: "1", DESIGN_FAIL: "1" } });
  assert.equal(both.status, 1, "둘 다 실패해도 FAIL");
});

test("게이트: 디자인 PR — 기능 · 디자인 둘 다 돌림(막는 호출 + 막지 않는 호출) · 디자인 테스트를 끄지 않음 (작업 0246)", () => {
  const r = gate(SCREEN, {});
  assert.equal(r.status, 0, r.out);
  const unit = r.npm.filter((c) => c === "test");
  assert.ok(unit.length >= 1);
  const blockingE2e = r.npm.filter((c) => c.includes("invert") || c.includes("(?!"));
  assert.ok(blockingE2e.length >= 1, `@design 를 뺀 막는 호출이 있음: ${r.npm}`);
  assert.ok(designCalls(r.npm).some((c) => !c.includes("invert") && !c.includes("(?!")), `@design 만 돌리는 호출이 있음: ${r.npm}`);
});

test("게이트: 평소 PR — 라벨이 없으면 @design 인자를 쓰지 않고 한 번만 돎(디자인 실패도 막음 = 구분 없음) · 판정 줄 아니오 (작업 0246)", () => {
  const r = gate(SCREEN, { labels: [], env: { DESIGN_FAIL: "1" } });
  assert.equal(r.status, 0, r.out);
  assert.deepEqual(designCalls(r.npm), [], "평소 PR 은 @design 로 나누지 않음");
  assert.match(r.out, /디자인 PR: 아니오/);
  assert.doesNotMatch(r.out, /막지 않음/);
});

test("게이트: 하루 마무리(대상 main) — 그날 디자인뿐이면 디자인 PR · @design 실패는 막지 않음 (작업 0246)", () => {
  const r = gate(SCREEN, { target: "main", env: { DESIGN_FAIL: "1" } });
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /디자인 PR: 예/);
});

test("게이트: 하루 마무리(대상 main) — 평소 PR 이 섞이면 평소 규칙(@design 로 나누지 않음) (작업 0246)", () => {
  const r = gate([...SCREEN, "apps/api/src/index.ts"], { target: "main", env: { DESIGN_FAIL: "1" } });
  assert.match(r.out, /디자인 PR: 아니오/);
  assert.deepEqual(designCalls(r.npm), []);
});

test("게이트: 라벨 있음 + 밖 파일 → 평소 + 경고 줄 (밖 파일 이름) (작업 0246)", () => {
  const r = gate([...SCREEN, "apps/web/src/features/home/lib/rank.ts"], { target: "develop" });
  assert.match(r.out, /디자인 PR: 아니오/);
  assert.match(r.out, /design 라벨인데 이 파일이 섞였다/);
  assert.match(r.out, /apps\/web\/src\/features\/home\/lib\/rank\.ts/);
  assert.deepEqual(designCalls(r.npm), []);
});

test("게이트: 라벨 읽기 실패(GITHUB_EVENT_PATH 없음 · 깨진 JSON)는 평소 — 죽지 않고 막는 쪽 (작업 0246)", () => {
  const none = gate(SCREEN, { env: { GITHUB_EVENT_PATH: "" } });
  assert.equal(none.status, 0, none.out);
  assert.match(none.out, /디자인 PR: 아니오/);
  assert.deepEqual(designCalls(none.npm), []);
  const dir = mkdtempSync(pathJoin(tmpdir(), "hav-ev-"));
  try {
    const bad = pathJoin(dir, "bad.json");
    writeFileSync(bad, "{ 깨진");
    const broken = gate(SCREEN, { env: { GITHUB_EVENT_PATH: bad } });
    assert.equal(broken.status, 0, broken.out);
    assert.match(broken.out, /디자인 PR: 아니오/);
    assert.deepEqual(designCalls(broken.npm), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("게이트: 로컬(CI 아님)은 라벨이 있어도 지금 그대로 — @design 로 나누지 않음 (작업 0246)", () => {
  const sb = sandbox({ changed: SCREEN });
  try {
    const r = sb.run({});
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm, ["typecheck", "lint", "test"]);
  } finally {
    sb.done();
  }
});

// ── e2e 범위 훅 (작업 0294) ──
import { cdOf, changedSpecs, decideE2e, e2eRuns, playwrightArgs, words as e2eWords } from "./e2e-guard.mjs";

const e2eEvent = (command, cwd = "/repo") => ({ tool_name: "Bash", tool_input: { command }, cwd });
const pick = (specs, mode = "selected") => () => ({ mode, specs, projects: ["넓은 화면"] });
const quick = () => "quick";
const full = () => "full";

test("e2e 훅: e2e · 게이트가 아닌 명령은 통과 (단위 · typecheck · lint · git · 글 안의 낱말)", () => {
  for (const c of [
    "npx vitest run",
    "npm test",
    "npm run -s typecheck && npm run lint",
    "cd apps/web && npx eslint src/a.tsx",
    'git commit -m "npx playwright test 로 확인"',
    'rig send dev-test@hav "npm run test:e2e 는 돌리지 마"',
    "node .tmp/mock/fix.mjs",
  ]) assert.equal(decideE2e(e2eEvent(c), "/repo", { allowed: pick([]), loop: quick }), null, c);
  assert.equal(decideE2e({ tool_name: "Edit", tool_input: {} }, "/repo"), null);
});

test("e2e 훅: spec 없는 로컬 e2e 는 전체 실행이라 막음 (npx · npm run · turbo · pnpm · node_modules/.bin)", () => {
  for (const c of [
    "cd /repo/.tmp/wt-0290 && npx playwright test",
    "npm run -s test:e2e",
    "npm run -s test:e2e -- -- --project='넓은 화면'",
    "npx turbo run test:e2e",
    "cd apps/web && pnpm exec playwright test --project=휴대폰",
    "(cd apps/web && ./node_modules/.bin/playwright test --workers=4)",
  ]) {
    const r = decideE2e(e2eEvent(c), "/repo", { allowed: pick(["a.spec.ts"]), loop: quick });
    assert.match(r ?? "", /전체 실행/, c);
    assert.match(r, /a\.spec\.ts/, "돌릴 수 있는 목록을 알려 줌");
  }
});

test("e2e 훅: 이 작업에서 바꾼 spec 은 통과 · 바꾸지 않은 spec 은 막고 이름을 알려 줌 (작업 0295)", () => {
  const deps = { allowed: pick(["a.spec.ts", "b.spec.ts"]), loop: quick };
  assert.equal(decideE2e(e2eEvent("cd apps/web && npx playwright test e2e/a.spec.ts e2e/b.spec.ts:38"), "/repo", deps), null);
  assert.equal(decideE2e(e2eEvent('npm run -s test:e2e -- -- --project="넓은 화면" e2e/a.spec.ts'), "/repo", deps), null);
  assert.equal(decideE2e(e2eEvent("cd apps/web && AIRFARE_FIXTURE=1 npx playwright test -c e2e/airfare.config.ts e2e/a.spec.ts"), "/repo", deps), null, "-c 값은 걸러내기 인자가 아님");
  const r = decideE2e(e2eEvent("npx playwright test e2e/a.spec.ts e2e/tap-44.spec.ts e2e/home.spec.ts"), "/repo", deps);
  assert.match(r ?? "", /바꾸지 않은 spec 입니다: tap-44\.spec\.ts, home\.spec\.ts/);
});

test("e2e 훅: 바꾼 spec 이 없으면 spec 실행도 막고 '대상이 없다'고 알려 줌", () => {
  const r = decideE2e(e2eEvent("npx playwright test e2e/a.spec.ts"), "/repo", { allowed: pick([], "none"), loop: quick });
  assert.match(r ?? "", /로컬 e2e 대상이 없습니다/);
});

test("e2e 훅: spec 이름이 아닌 걸러내기 인자 · --only-changed 는 막음", () => {
  for (const c of ["npx playwright test prices", "npx playwright test e2e/", "npx playwright test --only-changed=origin/develop"]) {
    assert.match(decideE2e(e2eEvent(c), "/repo", { allowed: pick(["prices-route.spec.ts"]), loop: quick }) ?? "", /걸러내기 인자/, c);
  }
});

test("e2e 훅: --last-failed · --list 는 통과", () => {
  const deps = { allowed: pick(["a.spec.ts"]), loop: quick };
  assert.equal(decideE2e(e2eEvent("npx playwright test --last-failed"), "/repo", deps), null);
  assert.equal(decideE2e(e2eEvent("npx playwright test --list"), "/repo", deps), null);
});

test("e2e 훅: checks.sh — Quick 은 통과 · Full 은 로컬 전체 게이트라 막음 · LOOP 앞붙임은 그대로 따름", () => {
  assert.equal(decideE2e(e2eEvent("bash .agents/checks.sh"), "/repo", { allowed: pick([]), loop: quick }), null);
  assert.match(decideE2e(e2eEvent("bash .agents/checks.sh"), "/repo", { allowed: pick([]), loop: full }) ?? "", /로컬 전체 게이트/);
  assert.equal(decideE2e(e2eEvent("LOOP=quick bash .agents/checks.sh"), "/repo", { allowed: pick([]), loop: full }), null);
  assert.match(decideE2e(e2eEvent("LOOP=full bash .agents/checks.sh"), "/repo", { allowed: pick([]), loop: quick }) ?? "", /로컬 전체 게이트/);
});

test("e2e 훅: 목록을 못 구하면(예외 · null) spec 지정 실행은 막지 않음 · 전체 실행은 그래도 막음", () => {
  const broken = { allowed: () => { throw new Error("git 없음"); }, loop: quick };
  assert.equal(decideE2e(e2eEvent("npx playwright test e2e/a.spec.ts"), "/repo", broken), null);
  assert.match(decideE2e(e2eEvent("npx playwright test"), "/repo", broken) ?? "", /전체 실행/);
});

test("e2e 훅: 실행 위치는 첫 cd 를 따름 · heredoc 본문은 명령이 아님 · 따옴표 값은 한 낱말", () => {
  assert.equal(cdOf("cd /repo/.tmp/wt-0290 && npx playwright test", "/x"), "/repo/.tmp/wt-0290");
  assert.equal(cdOf("(cd apps/web && npx playwright test)", "/repo"), "/repo/apps/web");
  assert.deepEqual(e2eRuns("cat > a.md <<'EOF'\nnpx playwright test\nEOF"), []);
  assert.deepEqual(e2eWords(`--project="넓은 화면" e2e/a.spec.ts`), ["--project=넓은 화면", "e2e/a.spec.ts"]);
  assert.deepEqual(playwrightArgs(["--project", "휴대폰", "e2e/a.spec.ts:12:3", "-g", "제목"]).specs, ["a.spec.ts"]);
  assert.deepEqual(playwrightArgs(["--project", "휴대폰", "-g", "제목"]).filters, []);
});

test("e2e 훅: 로컬로 돌릴 수 있는 spec = 이 작업에서 바꾼 apps/web/e2e/*.spec.ts · e2e-responsive/*.spec.ts 만 (화면 파일 · 도우미는 아님) (작업 0295 · 0429)", () => {
  assert.deepEqual(changedSpecs([
    "apps/web/src/features/travel-price/lib/airfare-view.ts",
    "apps/web/e2e/flights-axis.spec.ts",
    "apps/web/e2e/airfare-calendar.spec.ts",
    "apps/web/e2e/helpers.ts",
    "apps/web/e2e-responsive/prod.spec.ts",
    "apps/web/e2e-responsive/helpers.ts",
    ".agents/e2e-map.json",
  ]), ["airfare-calendar.spec.ts", "flights-axis.spec.ts", "prod.spec.ts"]);
  assert.deepEqual(changedSpecs(["apps/web/src/a.tsx"]), []);
  assert.deepEqual(changedSpecs(["apps/web/e2e-responsive/responsive.spec.ts"]), ["responsive.spec.ts"], "0429: 반응형 spec 만 바꿔도 로컬로 돌릴 수 있음");
  assert.deepEqual(changedSpecs(["apps/web/e2e-responsive/sub/x.spec.ts", "apps/web/e2e-responsivex/y.spec.ts", "apps/web/e2e-responsive/z.ts"]), [], "하위 폴더 · 이름만 비슷한 폴더 · spec 이 아닌 파일은 아님");
});

test("게이트: CI(PR) 대상 develop 은 build + 고른 spec 을 돎 (건너뛰지 않음) — 대상 main 은 그대로 전체 (작업 0295 · 0499)", () => {
  const dev = gate(["apps/web/src/features/home/components/ticket.tsx", "apps/web/src/features/home/lib/rank.ts"], { labels: [], target: "develop" });
  assert.equal(dev.status, 0, dev.out);
  assert.deepEqual(dev.npm.slice(0, 5), ["typecheck", "lint", "test", "build", "test:e2e"], "develop: build + e2e");
  assert.doesNotMatch(dev.out, /test:e2e 건너뜀/);
  const main = gate(["apps/web/src/features/home/components/ticket.tsx", "apps/web/src/features/home/lib/rank.ts"], { labels: [], target: "main" });
  assert.equal(main.status, 0, main.out);
  assert.ok(main.npm.includes("test:e2e"), `main: 전체 e2e 를 돎 ${main.npm}`);
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0313 — 운영 버전 관리(Changesets): 변경 기록 경고 · 릴리스 글 꺼내기

test("변경 기록 경고: 운영 화면 코드가 바뀌었는데 .changeset 이 없으면 알림 · 자료 · 문서 · 어드민 · 테스트만이면 조용함 (작업 0313)", async () => {
  const { checkChangesets } = await import("./changeset-check.mjs");
  assert.equal(checkChangesets(["apps/web/src/features/home/home.tsx"]).warn.length, 1);
  // 공통 UI 는 운영 화면 경고 + @hav/ui 줄 없음 경고 (작업 0475)
  const ui = checkChangesets(["packages/ui/src/components/form/button.tsx"]).warn;
  assert.equal(ui.length, 2);
  assert.match(ui[0], /운영 화면/);
  assert.match(ui[1], /@hav\/ui/);
  for (const quiet of [["apps/api/data/geo-answers/2026-11-23.json"], ["docs/marketing/2026-11-23/문구.md"], ["apps/admin/src/features/geo/geo-page.tsx"], ["apps/web/src/features/home/today/picked.test.ts"], ["apps/web/e2e/home.spec.ts"]]) {
    assert.deepEqual(checkChangesets(quiet).warn, [], quiet[0]);
  }
});

test("변경 기록 경고: 운영(@hav/web) 말고 다른 패키지를 적으면 알림 (작업 0313)", async () => {
  const { checkChangesets } = await import("./changeset-check.mjs");
  const read = () => '---\n"@hav/web": minor\n"@hav/admin": patch\n---\n\n설명\n';
  const r = checkChangesets([".changeset/README.md"], read);
  assert.deepEqual(r.warn, [], "README 는 변경 기록이 아님");
  assert.equal(checkChangesets([], read).warn.length, 0);
});

test("릴리스 글: CHANGELOG 의 그 버전 칸만 · 없으면 null (작업 0313)", async () => {
  const { notesFor } = await import("../../scripts/release-notes.mjs");
  const log = "# @hav/web\n\n## 1.1.0\n\n### 기능\n\n- 새 단추\n\n## 1.0.0\n\n첫 버전\n";
  assert.equal(notesFor(log, "1.1.0"), "### 기능\n\n- 새 단추");
  assert.equal(notesFor(log, "1.0.0"), "첫 버전");
  assert.equal(notesFor(log, "2.0.0"), null);
});

test("작업 번호: 폴더 · 브랜치 · 열린 PR 중 가장 큰 번호 + 1 · 번호 없는 이름 무시 · 비면 0001 (작업 0440)", async () => {
  const { nextSpecId } = await import("./new-spec.mjs");
  const dirs = ["0007-cart", "_template", "_template-full", "memo-9999"];
  assert.equal(nextSpecId({ dirs, branches: [], titles: [] }), "0008");
  assert.equal(nextSpecId({ dirs, branches: ["main", "origin/task/0012-sea", "origin/release-9999", "origin/task/no-number"], titles: [] }), "0013", "원격 작업 브랜치");
  assert.equal(nextSpecId({ dirs, branches: ["task/0015-local"], titles: [] }), "0016", "푸시 전 로컬 브랜치");
  assert.equal(nextSpecId({ dirs, branches: ["origin/admin-0020-board", "admin-0018-x"], titles: [] }), "0021", "어드민 브랜치");
  assert.equal(nextSpecId({ dirs, branches: ["origin/task/0012-a"], titles: ["작업 0030: 패치(버그): 번호", "문구 수정", "Bump lib from 1000 to 2000", "되돌림: 작업 9000: x"] }), "0031", "열린 PR 제목");
  assert.equal(nextSpecId({ dirs: [], branches: [], titles: [] }), "0001");
  assert.equal(nextSpecId({}), "0001");
});

test("작업 번호: 원격 · gh 가 안 되면 경고 한 줄씩 · 죽지 않고 아는 것으로 정함 (작업 0440)", () => {
  const root = mkdtempSync(pathJoin(tmpdir(), "hav-spec-id-"));
  try {
    for (const d of ["0004-old", "_template"]) mkdirSync(pathJoin(root, ".agents/specs", d), { recursive: true });
    writeFileSync(pathJoin(root, ".agents/specs/_template/prd.md"), "x\n");
    const bin = pathJoin(root, "bin");
    mkdirSync(bin);
    writeFileSync(pathJoin(bin, "gh"), "#!/bin/sh\nexit 1\n", { mode: 0o755 });
    const sh = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { cwd: root, stdio: "ignore" });
    sh("init", "-q");
    sh("commit", "-q", "--allow-empty", "-m", "init");
    sh("branch", "task/0009-x");
    sh("remote", "add", "origin", pathJoin(root, "no-such-remote"));
    const r = spawnSync(process.execPath, [fileURLToPath(new URL("./new-spec.mjs", import.meta.url)), "demo"], { cwd: root, encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: root, PATH: `${bin}:${process.env.PATH}` } });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(fsExists(pathJoin(root, ".agents/specs/0010-demo/prd.md")), r.stdout);
    const warns = r.stderr.split("\n").filter((l) => l.startsWith("경고:"));
    assert.equal(warns.length, 2, r.stderr);
    assert.match(warns[0], /원격/);
    assert.match(warns[1], /gh/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// 작업 0455 PR 1 — 스토리북 설치 구조 (파일만 읽음 · 설치 없이 돎)
// main 에는 storybook/ 을 보내지 않음 — 폴더가 통째로 없을 때만 건너뜀 (작업 0427 방식)
const sbTest = (name, fn) => test(name, { skip: !fsExists(pathJoin(REPO, "storybook")) && "storybook/ 없음 (main)" }, fn);
const sbText = (p) => fsRead(pathJoin(REPO, p), "utf8");
const sbJson = (p) => JSON.parse(sbText(p));
const sbWalk = (dir) => (fsExists(pathJoin(REPO, dir)) ? readdirSync(pathJoin(REPO, dir), { withFileTypes: true }) : []).flatMap((d) => (d.name === "node_modules" ? [] : d.isDirectory() ? sbWalk(`${dir}/${d.name}`) : [`${dir}/${d.name}`]));

sbTest("0455 R1 · R4 스토리북은 워크스페이스 밖 한 벌 · 루트 lockfile 에 없음 · a11y · vitest 애드온 · 유료 없음", () => {
  assert.ok(fsExists(pathJoin(REPO, "storybook/package-lock.json")));
  const pkg = sbJson("storybook/package.json");
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const d of ["storybook", "@storybook/react-vite", "@storybook/addon-a11y", "@storybook/addon-vitest", "vitest"]) assert.ok(deps[d], d);
  assert.ok(!Object.keys(deps).some((d) => /chromatic/i.test(d)));
  assert.ok(!JSON.stringify(sbJson("package.json").workspaces).includes("storybook"));
  assert.ok(!/node_modules\/(@storybook|storybook)[\/"]/.test(sbText("package-lock.json")), "루트 lockfile 에 storybook");
  const major = (v) => v.replace(/^\D*/, "").split(".")[0];
  assert.equal(major(deps.vitest), major(sbJson("packages/ui/package.json").devDependencies.vitest), "vitest 큰 판이 다름");
});

sbTest("0455 R2 설정: 토큰 CSS · React 한 벌(dedupe)", () => {
  const all = sbWalk("storybook/ui/.storybook").map(sbText).join("\n");
  assert.match(all, /tokens\.css/);
  assert.match(all, /dedupe[\s\S]{0,80}react/);
});

sbTest("0455 R3 범용 부품마다 스토리 하나 (storybook/ui/stories/<폴더>/<이름>.stories.tsx)", () => {
  const parts = sbWalk("packages/ui/src/components").filter((f) => f.endsWith(".tsx") && !/\.(test|stories)\.tsx$/.test(f)).map((f) => f.slice("packages/ui/src/components/".length, -".tsx".length));
  assert.equal(parts.length, 31);
  const missing = parts.filter((p) => !fsExists(pathJoin(REPO, `storybook/ui/stories/${p}.stories.tsx`)));
  assert.deepEqual(missing, []);
});

sbTest("0455 R5 · R8 npm run storybook:ui · 설치 전 안내 · 빌드 결과물 ignore", () => {
  assert.ok(sbJson("package.json").scripts["storybook:ui"]);
  assert.match(sbText(".gitignore"), /storybook-static/);
  mkdirSync(pathJoin(REPO, ".tmp"), { recursive: true });
  const root = mkdtempSync(pathJoin(REPO, ".tmp", "sb-"));
  try {
    mkdirSync(pathJoin(root, "scripts"), { recursive: true });
    mkdirSync(pathJoin(root, "storybook"), { recursive: true });
    copyFileSync(pathJoin(REPO, "scripts/storybook.mjs"), pathJoin(root, "scripts/storybook.mjs"));
    copyFileSync(pathJoin(REPO, "storybook/package.json"), pathJoin(root, "storybook/package.json"));
    const r = spawnSync(process.execPath, [pathJoin(root, "scripts/storybook.mjs"), "ui"], { cwd: root, encoding: "utf8", timeout: 20_000 });
    assert.notEqual(r.status, 0);
    assert.match(r.stdout + r.stderr, /npm (install|ci)/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// 작업 0455 PR 2 — 운영 · 어드민 스토리북 구조 (파일만 읽음)
const sbParts = (base, skip = () => false) => sbWalk(base).filter((f) => f.endsWith(".tsx") && !/\.(test|stories)\.tsx$/.test(f)).map((f) => f.slice(base.length + 1, -".tsx".length)).filter((p) => !skip(p));

for (const [layer, base, count, skip] of [["web", "apps/web/src/shared", 13, (p) => p.startsWith("seo/")], ["admin", "apps/admin/src/shared/ui", 7, undefined]]) {
  sbTest(`0455 R9~R11 ${layer}: 부품마다 스토리 하나 · npm run storybook:${layer} · 검사 프로젝트`, () => {
    const parts = sbParts(base, skip);
    assert.equal(parts.length, count);
    assert.deepEqual(parts.filter((p) => !fsExists(pathJoin(REPO, `storybook/${layer}/stories/${p}.stories.tsx`))), []);
    assert.ok(sbJson("package.json").scripts[`storybook:${layer}`]);
    assert.ok(sbJson("storybook/package.json").scripts[layer]);
    assert.match(sbText("storybook/vitest.config.ts"), new RegExp(`layer\\(["']${layer}["']\\)`));
  });
}

sbTest("0455 R9 · R10 테마: 운영은 전역 스타일 · Pretendard · 어드민은 .adm 틀 · admin.css · 색 변수 · IBM Plex", () => {
  const cfg = (layer) => sbWalk(`storybook/${layer}/.storybook`).map(sbText).join("\n");
  for (const re of [/globals\.css/, /pretendard/i]) assert.match(cfg("web"), re);
  for (const re of [/admin\.css/, /admin-colors\.css/, /\badm\b/, /ibm-plex/i]) assert.match(cfg("admin"), re);
});

sbTest("0455 Next 의존은 별칭 가짜 · 스토리는 실제 API 를 부르지 않음 · 접근성 규칙 끄기 없음", () => {
  assert.ok(sbWalk("storybook/web/mocks").length > 0);
  assert.ok(!Object.keys({ ...sbJson("storybook/package.json").devDependencies }).includes("@storybook/nextjs-vite"));
  const files = sbWalk("storybook").filter((f) => /\.tsx?$/.test(f) && !f.includes("storybook-static"));
  for (const f of files) {
    assert.doesNotMatch(sbText(f), /api\.flapfx\.com|workers\.dev/, f);
    // 하나뿐인 예외 (lead 결정 · sdd): 바닥 환율 띠 기본 스토리의 color-contrast — #551 시안 대기. 그 밖의 끄기는 모두 실패
    const text = f === "storybook/web/stories/ticker/fixed-ticker.stories.tsx" ? sbText(f).replace('{ id: "color-contrast", enabled: false }', "") : sbText(f);
    assert.doesNotMatch(text, /enabled:\s*false|a11y:\s*\{[^}]*(disable|test:\s*["'](off|todo))/, f);
  }
  for (const layer of ["web", "admin"]) assert.match(sbWalk(`storybook/${layer}/.storybook`).map(sbText).join("\n"), /test:\s*["']error["']|preview-shared|\.\.\/\.\.\//, layer);
});

sbTest("0455 R9 테마: 운영 스토리북 body 도 사이트(layout.tsx)처럼 바탕 bg-surface · 글자 text-fg", () => {
  assert.match(sbText("apps/web/src/app/layout.tsx"), /<body className="bg-surface text-fg"/);
  const cfg = sbWalk("storybook/web/.storybook").map(sbText).join("\n");
  assert.match(cfg, /text-fg|--hav-fg|--color-fg/);
  assert.match(cfg, /bg-surface|--hav-surface|--color-surface/);
});

test("0482 작업 번호: 먼저 만든 같은 이름의 작업 브랜치 번호를 다시 씀 · 아니면 null", async () => {
  const { currentBranchId } = await import("./new-spec.mjs");
  const dirs = ["0007-cart", "_template"];
  assert.equal(currentBranchId({ branch: "task/0009-demo", name: "demo", dirs }), "0009");
  assert.equal(currentBranchId({ branch: "admin-0009-demo", name: "demo", dirs }), "0009", "어드민 브랜치");
  assert.equal(currentBranchId({ branch: "task/0009-other", name: "demo", dirs }), null, "이름이 다름");
  assert.equal(currentBranchId({ branch: "task/0007-demo", name: "demo", dirs }), null, "그 번호 폴더가 이미 있음");
  assert.equal(currentBranchId({ branch: "develop", name: "demo", dirs }), null);
  assert.equal(currentBranchId({ name: "demo", dirs }), null, "떨어진 HEAD");
});

// 작업 0487 — CI 가 검사를 작업별로 나눠 부름: --plan(판정) · --step <이름>(하나만) · 인자 없음은 전부 차례로
const inSandbox = (changed, fn) => {
  const sb = sandbox({ changed });
  try {
    return fn(sb);
  } finally {
    sb.done();
  }
};
const planOf = (out) => Object.fromEntries([...out.matchAll(/^(mode|design|long|skip_e2e|e2e_apps|e2e_args|story|layers|spec_ok|pre_ok|code)=(.*)$/gm)].map((m) => [m[1], m[2]]));
const SRC = ["apps/web/src/a.tsx"];
const PRE = ["spec-check", "protected"];

test("0487 인자 없음: 작업 기록 → 보호 파일 → typecheck · lint · test · build · e2e → 하네스 순서 그대로", () => {
  inSandbox(SRC, (sb) => {
    const r = sb.run({ LOOP: "full" });
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.calls, [...PRE, "npm:typecheck", "npm:lint", "npm:test", "npm:build", "npm:test:e2e", "harness-test", "scope"]);
    assert.match(r.out, /결과: ✅ ALL PASS \(full\) — 완료라고 말해도 됨/);
  });
});

test("0487 --plan: 작업 기록 · 보호 파일만 검사하고 값 열한 개를 출력 (0500 에 e2e_args · 0504 에 code 추가) · GITHUB_OUTPUT 에도 · 프로젝트 검사 없음", () => {
  inSandbox(SRC, (sb) => {
    const dir = mkdtempSync(pathJoin(tmpdir(), "hav-out-"));
    try {
      const file = pathJoin(dir, "out");
      writeFileSync(file, "");
      const r = sb.run({ ...CI_PR, GITHUB_BASE_REF: "develop", GITHUB_OUTPUT: file }, ["--plan"]);
      assert.equal(r.status, 0, r.out);
      assert.deepEqual(r.calls, PRE);
      const v = planOf(r.out);
      assert.deepEqual(Object.keys(v), ["mode", "design", "long", "skip_e2e", "e2e_apps", "e2e_args", "story", "layers", "spec_ok", "pre_ok", "code"]);
      assert.deepEqual([v.mode, v.design, v.long, v.skip_e2e, v.story, v.spec_ok, v.pre_ok], ["quick", "0", "1", "0", "0", "1", "1"], "develop 도 e2e 를 돎(연결표 없는 모래판은 고르기 실패 → 전체 · 0499)");
      assert.deepEqual(planOf(fsRead(file, "utf8")), v);
      assert.doesNotMatch(r.out, /완료라고 말해도 됨/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

test("0487 --plan: main 대상은 build + 운영 사이트 e2e · 작업 기록 건너뜀", () => {
  inSandbox(SRC, (sb) => {
    const r = sb.run({ ...CI_PR, GITHUB_BASE_REF: "main" }, ["--plan"]);
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.calls, ["protected"]);
    const v = planOf(r.out);
    assert.deepEqual([v.long, v.skip_e2e, v.e2e_apps], ["1", "0", "web"]);
  });
});

test("0487 --plan: 보호 파일 승인 없으면 FAIL · pre_ok=0 · 승인(ALLOW_PROTECTED)이면 통과 · 작업 기록 실패는 spec_ok=0", () => {
  inSandbox(SRC, (sb) => {
    const env = { ...CI_PR, GITHUB_BASE_REF: "develop", PROTECTED_FAIL: "1" };
    const no = sb.run(env, ["--plan"]);
    assert.equal(no.status, 1, no.out);
    assert.deepEqual([planOf(no.out).spec_ok, planOf(no.out).pre_ok], ["1", "0"]);
    const yes = sb.run({ ...env, ALLOW_PROTECTED: "1" }, ["--plan"]);
    assert.equal(yes.status, 0, yes.out);
    assert.equal(planOf(yes.out).pre_ok, "1");
    const spec = sb.run({ ...CI_PR, GITHUB_BASE_REF: "develop", SPEC_FAIL: "1" }, ["--plan"]);
    assert.equal(spec.status, 1, spec.out);
    assert.deepEqual([planOf(spec.out).spec_ok, planOf(spec.out).pre_ok], ["0", "0"]);
  });
});

test("0487 --step typecheck · lint · harness: 그것만 돎 · 작업 기록 · 보호 파일을 다시 검사하지 않음", () => {
  inSandbox(SRC, (sb) => {
    for (const [step, calls] of [["typecheck", ["npm:typecheck"]], ["lint", ["npm:lint"]], ["harness", ["harness-test", "scope"]]]) {
      const r = sb.run({ PROTECTED_FAIL: "1", SPEC_FAIL: "1" }, ["--step", step]);
      assert.equal(r.status, 0, r.out);
      assert.deepEqual(r.calls, calls, step);
      assert.doesNotMatch(r.out, /완료라고 말해도 됨/, step);
    }
  });
});

test("0487 --step test: 판정 값을 받아 test 만 · 앞 검사 실패를 섞지 않음 · 디자인 PR 은 기능 · 디자인 두 번 · 기능 실패는 FAIL", () => {
  inSandbox(SRC, (sb) => {
    const plan = { PLAN_MODE: "quick", PLAN_DESIGN: "0" }; // checks.yml 이 test 작업에 주는 값
    const r = sb.run(plan, ["--step", "test"]);
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.calls, ["npm:test"]);
    const design = sb.run({ ...plan, PLAN_DESIGN: "1", DESIGN_FAIL: "1" }, ["--step", "test"]);
    assert.equal(design.status, 0, design.out);
    assert.equal(design.npm.filter((c) => c === "test").length, 2, JSON.stringify(design.npm));
    assert.equal(designCalls(design.npm).length, 2, "기능(제외) · 디자인 두 호출");
    assert.match(design.out, /디자인 PR: 예/);
    assert.equal(sb.run({ ...plan, FUNC_FAIL: "1" }, ["--step", "test"]).status, 1);
  });
});

test("0487 --step build-e2e: 판정 값대로 — build + e2e · develop 은 build 만 · 긴 단계 아니면 없음 · 앞 검사 실패면 돌리지 않고 FAIL", () => {
  inSandbox(SRC, (sb) => {
    const plan = { PLAN_MODE: "full", PLAN_LONG: "1", PLAN_SKIP_E2E: "0", PLAN_SPEC_OK: "1", PLAN_PRE_OK: "1" };
    for (const [env, npm] of [[{}, ["build", "test:e2e"]], [{ PLAN_SKIP_E2E: "1" }, ["build"]], [{ PLAN_LONG: "0" }, []]]) {
      const r = sb.run({ ...plan, ...env }, ["--step", "build-e2e"]);
      assert.equal(r.status, 0, r.out);
      assert.deepEqual(r.calls, npm.map((c) => `npm:${c}`), JSON.stringify(env));
    }
    const blocked = sb.run({ ...plan, PLAN_PRE_OK: "0" }, ["--step", "build-e2e"]);
    assert.equal(blocked.status, 1, blocked.out);
    assert.deepEqual(blocked.calls, []);
    assert.match(blocked.out, /build · test:e2e 건너뜀/);
  });
});

test("0487 --step: 판정 값(PLAN_MODE)이 없으면 스스로 검사하고 계산", () => {
  inSandbox(SRC, (sb) => {
    const r = sb.run({ LOOP: "full" }, ["--step", "build-e2e"]);
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.calls, [...PRE, "npm:build", "npm:test:e2e"]);
  });
});

test("0487 --step storybook: 바뀐 층 없으면 한 줄 · 앞 검사 실패면 건너뜀 · 대상이 아니면 아무것도 안 함", () => {
  inSandbox(SRC, (sb) => {
    const plan = { PLAN_MODE: "full", PLAN_STORY: "1", PLAN_SPEC_OK: "1", PLAN_PRE_OK: "1" };
    const none = sb.run(plan, ["--step", "storybook"]);
    assert.equal(none.status, 0, none.out);
    assert.match(none.out, /부품 검증 없음/);
    const blocked = sb.run({ ...plan, PLAN_LAYERS: "ui", PLAN_PRE_OK: "0" }, ["--step", "storybook"]);
    assert.equal(blocked.status, 1, blocked.out);
    assert.match(blocked.out, /부품 검증 건너뜀/);
    const off = sb.run({ ...plan, PLAN_STORY: "0", PLAN_LAYERS: "ui" }, ["--step", "storybook"]);
    assert.equal(off.status, 0, off.out);
    for (const r of [none, blocked, off]) assert.deepEqual(r.calls, []);
  });
});

test("0487 모르는 인자 · 모르는 단계 · 이름 없는 --step 은 아무것도 돌리지 않고 종료 2", () => {
  inSandbox(SRC, (sb) => {
    for (const args of [["--step", "deploy"], ["--step"], ["--step", ""], ["--step", "typecheck lint"], ["--fast"]]) {
      const r = sb.run({}, args);
      assert.equal(r.status, 2, `${JSON.stringify(args)} ${r.out}`);
      assert.deepEqual(r.calls, [], JSON.stringify(args));
    }
  });
});

const needsJson = (results) => JSON.stringify(Object.fromEntries(Object.entries(results).map(([name, result]) => [name, { result, outputs: {} }])));

test("0487 --gate: 성공 · 건너뜀만 있으면 통과 · 아무 검사도 다시 돌리지 않고 실패 표시가 없음", () => {
  inSandbox(SRC, (sb) => {
    for (const results of [{ prep: "success", test: "success" }, { prep: "success", "build-e2e": "skipped", storybook: "skipped" }]) {
      const r = sb.run({ NEEDS: needsJson(results) }, ["--gate"]);
      assert.equal(r.status, 0, r.out);
      assert.deepEqual(r.calls, []);
      assert.match(r.out, /결과: ✅ ALL PASS/);
      assert.doesNotMatch(r.out, /❌/);
      for (const [name, result] of Object.entries(results)) assert.ok(r.out.includes(`${name}: ${result}`), `${name} ${r.out}`);
    }
  });
});

test("0487 --gate: failure · cancelled 가 하나라도 있으면 FAIL · 어느 작업인지 표시", () => {
  inSandbox(SRC, (sb) => {
    for (const bad of ["failure", "cancelled"]) {
      const r = sb.run({ NEEDS: needsJson({ prep: "success", test: bad, storybook: "skipped" }) }, ["--gate"]);
      assert.equal(r.status, 1, r.out);
      assert.ok(r.out.includes(`❌ test: ${bad}`), r.out);
      assert.match(r.out, /결과: ❌ FAIL/);
      assert.doesNotMatch(r.out, /ALL PASS/);
    }
  });
});

test("0487 --gate: 결과를 읽지 못하면(없음 · 빈 값 · 깨진 JSON · 작업 0개) 통과시키지 않음", () => {
  inSandbox(SRC, (sb) => {
    for (const env of [{}, { NEEDS: "" }, { NEEDS: "{ 깨진" }, { NEEDS: "{}" }, { NEEDS: "null" }]) {
      const r = sb.run(env, ["--gate"]);
      assert.equal(r.status, 1, `${JSON.stringify(env)} ${r.out}`);
      assert.doesNotMatch(r.out, /ALL PASS/);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0500 — PR 검사가 고른 spec 을 build-e2e 작업이 받지 못하던 버그 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   원인: --plan 이 고른 spec · 프로젝트를 내지 않았고 --step build-e2e 는 decide() 를 안 불러 E2E_ARGS 가 비어 늘 전체를 돌았음
//   [계약] --plan 은 e2e_args=<한 줄 JSON 문자열 배열> 을 냄 (e2e_apps 다음 · 전체면 []) · GITHUB_OUTPUT 에도 같은 한 줄
//          PLAN_E2E_ARGS(그 JSON)가 있으면 load_plan 이 E2E_ARGS 로 풀어 --step build-e2e 가 test:e2e 에 넘김
//          test:e2e 에는 npm 의 구분자 `--` 가 딱 하나 (두 번이면 playwright 가 뒤 인자를 무시함 · 같은 날 조각 옵션 버그)
// ─────────────────────────────────────────────────────────────────────────────
const e2eArgsOf = (out) => {
  const m = /^e2e_args=(.*)$/m.exec(out);
  assert.ok(m, `--plan 출력에 e2e_args 줄이 있어야 함:\n${out}`);
  return { raw: m[1], list: JSON.parse(m[1]) };
};
/** --plan 출력 → --step build-e2e 가 받는 환경 (checks.yml 의 prep outputs → build-e2e env 와 같은 연결) */
const planEnv = (out) => {
  const v = planOf(out);
  return { PLAN_MODE: v.mode, PLAN_DESIGN: v.design, PLAN_LONG: v.long, PLAN_SKIP_E2E: v.skip_e2e, PLAN_E2E_APPS: v.e2e_apps, PLAN_E2E_ARGS: v.e2e_args, PLAN_STORY: v.story, PLAN_LAYERS: v.layers, PLAN_SPEC_OK: v.spec_ok, PLAN_PRE_OK: v.pre_ok };
};
const afterE2e = (r) => r.npm.slice(r.npm.indexOf("test:e2e") + 1);

test("0500 --plan: develop PR 이 고른 spec · 프로젝트를 e2e_args 한 줄 JSON 으로 냄 (GITHUB_OUTPUT 에도 같은 한 줄)", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"], base: APP_BASE }));
  const dir = mkdtempSync(pathJoin(tmpdir(), "hav-out-"));
  try {
    const file = pathJoin(dir, "out");
    writeFileSync(file, "");
    const r = sb.run({ ...DEVELOP_PR, GITHUB_OUTPUT: file }, ["--plan"]);
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(r.npm, [], "--plan 은 프로젝트 검사를 돌리지 않음");
    const { raw, list } = e2eArgsOf(r.out);
    assert.ok(!raw.includes("\n"));
    assert.ok(list.includes("--project=넓은 화면") && list.includes("--project=휴대폰"), JSON.stringify(list));
    assert.ok(list.includes("back-to-top.spec.ts"), JSON.stringify(list));
    assert.ok(!list.some((x) => /home\.spec\.ts/.test(x)), "연결표 밖 spec 이 섞이면 안 됨");
    assert.equal(e2eArgsOf(fsRead(file, "utf8")).raw, raw, "GITHUB_OUTPUT 의 값이 출력과 같아야 함");
  } finally {
    rmSync(dir, { recursive: true, force: true });
    sb.done();
  }
});

test("0500 연결: --plan 이 낸 값을 --step build-e2e 가 받아 고른 spec · 프로젝트만 test:e2e 에 넘김 (함수 단위가 아니라 prep → build-e2e 연결까지)", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"], base: APP_BASE }));
  try {
    const plan = sb.run({ ...DEVELOP_PR }, ["--plan"]);
    assert.equal(plan.status, 0, plan.out);
    const { list } = e2eArgsOf(plan.out);
    // build-e2e 는 다른 환경에서 돎: 바뀐 파일을 스스로 다시 계산하지 않고 PLAN_* 만 받음 → 연결표에 안 맞는 가짜 파일 상태에서도 같아야 함
    const step = sb.run({ ...CI_PR, ...planEnv(plan.out) }, ["--step", "build-e2e"]);
    assert.equal(step.status, 0, step.out);
    assert.deepEqual(step.npm.slice(0, 2), ["build", "test:e2e"], JSON.stringify(step.npm));
    assert.deepEqual(afterE2e(step), ["--", ...list], "npm 구분자 -- 하나 + 고른 인자 그대로 (프로젝트 이름의 공백도 한 인자)");
    assert.match(step.out, /고른 spec|build \+ 고른/, "고른 spec 으로 돈다는 줄이 로그에 남아야 함 (0500 완료 기준)");
  } finally {
    sb.done();
  }
});

test("0500 연결: 전체로 도는 판정이면 e2e_args=[] · build-e2e 가 spec 인자 없이 전체 (연결표 밖 파일)", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/bff/proxy.ts"], base: APP_BASE }));
  try {
    const plan = sb.run({ ...DEVELOP_PR }, ["--plan"]);
    assert.deepEqual(e2eArgsOf(plan.out).list, []);
    const step = sb.run({ ...CI_PR, ...planEnv(plan.out) }, ["--step", "build-e2e"]);
    assert.equal(step.status, 0, step.out);
    assert.deepEqual(step.npm.slice(0, 2), ["build", "test:e2e"]);
    assert.ok(!step.npm.some((x) => /\.spec\.ts|^--project/.test(x)), JSON.stringify(step.npm));
  } finally {
    sb.done();
  }
});

test("0500 연결: PLAN_E2E_ARGS 가 없거나 비어 있으면(옛 prep) 전체 · 깨진 JSON 도 spec 을 지어내지 않고 전체", () => {
  inSandbox(SRC, (sb) => {
    const base = { PLAN_MODE: "quick", PLAN_LONG: "1", PLAN_SKIP_E2E: "0", PLAN_SPEC_OK: "1", PLAN_PRE_OK: "1" };
    for (const e of [{}, { PLAN_E2E_ARGS: "" }, { PLAN_E2E_ARGS: "[]" }, { PLAN_E2E_ARGS: "{깨진" }]) {
      const r = sb.run({ ...base, ...e }, ["--step", "build-e2e"]);
      assert.equal(r.status, 0, `${JSON.stringify(e)} ${r.out}`);
      assert.deepEqual(r.npm.slice(0, 2), ["build", "test:e2e"], JSON.stringify(e));
      assert.ok(!r.npm.some((x) => /\.spec\.ts|^--project/.test(x)), `${JSON.stringify(e)} ${JSON.stringify(r.npm)}`);
    }
  });
});

test("0500 연결: 인자에 따옴표 · 공백 · 셸 문자가 있어도 한 인자로 그대로 (셸이 다시 쪼개지 않음)", () => {
  inSandbox(SRC, (sb) => {
    const args = ["--project=넓은 화면", "a b.spec.ts", "it's.spec.ts", "x;y.spec.ts"];
    const r = sb.run({ PLAN_MODE: "quick", PLAN_LONG: "1", PLAN_SKIP_E2E: "0", PLAN_SPEC_OK: "1", PLAN_PRE_OK: "1", PLAN_E2E_ARGS: JSON.stringify(args) }, ["--step", "build-e2e"]);
    assert.equal(r.status, 0, r.out);
    assert.deepEqual(afterE2e(r), ["--", ...args]);
  });
});

test("0500 인자 없이 한 번에 돌려도 test:e2e 의 구분자 -- 는 하나 (두 번이면 playwright 가 뒤 인자를 무시)", () => {
  const sb = withMap(sandbox({ changed: ["apps/web/src/features/back-to-top/a.tsx"], base: APP_BASE }));
  try {
    const all = sb.run({ ...DEVELOP_PR });
    assert.equal(all.status, 0, all.out);
    const a = afterE2e(all);
    assert.equal(a.filter((x) => x === "--").length, 1, JSON.stringify(a));
    assert.equal(a[0], "--");
    assert.ok(a.includes("back-to-top.spec.ts"));
  } finally {
    sb.done();
  }
});

test("0500 checks.yml: prep 이 e2e_args 를 내보내고 build-e2e 가 PLAN_E2E_ARGS 로 받음", () => {
  const yml = fsRead(pathJoin(REPO, ".github", "workflows", "checks.yml"), "utf8");
  assert.match(yml, /e2e_args:\s*\$\{\{\s*steps\.plan\.outputs\.e2e_args\s*\}\}/, "prep outputs 에 e2e_args");
  const job = yml.slice(yml.indexOf("  build-e2e:"), yml.indexOf("  storybook:"));
  assert.match(job, /PLAN_E2E_ARGS:\s*\$\{\{\s*needs\.prep\.outputs\.e2e_args\s*\}\}/, "build-e2e env 에 PLAN_E2E_ARGS");
});

// ─────────────────────────────────────────────────────────────────────────────
// 작업 0504 — 문서 · 설정만 바뀐 PR 은 하네스만 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   [계약] code-needed.mjs — codeNeeded(files, base): base 는 대상 브랜치 이름 · false 는 develop 대상이고
//          바뀐 파일이 1개 이상 · 모두 조용한 경로 · apps/api/data/ · storybook/ 가 없을 때만
//          --plan 은 code=0|1 을 냄 (판정하지 못하면 1) · checks.yml 은 code 가 0 일 때만 typecheck · lint · test 를 건너뜀
// ─────────────────────────────────────────────────────────────────────────────
const ROOT_CONFIGS = [".gitignore", ".gitattributes", ".editorconfig"];
const QUIET_ONLY = [".agents/scripts/a.mjs", "docs/a.md", "rigs/hav/x.yaml", ".claude/settings.json", "README.md", ".tmp/a.json", ...ROOT_CONFIGS];

test("0504 R1 맨 앞의 .gitignore · .gitattributes · .editorconfig 는 조용한 경로 — e2e 도 none", async () => {
  const { isQuietPath } = await import("./quiet-paths.mjs");
  const { e2eNeeded } = await import("./e2e-needed.mjs");
  const { selectE2e } = await import("./e2e-select.mjs");
  for (const f of ROOT_CONFIGS) assert.equal(isQuietPath(f), true, f);
  assert.equal(e2eNeeded(ROOT_CONFIGS), false);
  assert.deepEqual(selectE2e(ROOT_CONFIGS, { target: "develop", map: FAKE_MAP }), { mode: "none", specs: [], projects: [] });
});

test("0504 R1 이름이 정확히 같고 맨 앞일 때만 — 비슷한 이름 · 하위 폴더는 조용하지 않음", async () => {
  const { isQuietPath } = await import("./quiet-paths.mjs");
  for (const f of ["apps/web/.gitignore", "packages/ui/.editorconfig", ".gitignorex", ".gitignore.bak", ".gitattributes/a.ts", "x.editorconfig", ".gitmodules"]) assert.equal(isQuietPath(f), false, f);
});

test("0504 R2 develop 대상에서 모두 조용한 파일이면 code 불필요 · 하나라도 섞이면 필요 · 빈 목록(판정 불가)은 필요", async () => {
  const { codeNeeded } = await import("./code-needed.mjs");
  assert.equal(codeNeeded(QUIET_ONLY, "develop"), false);
  for (const f of QUIET_ONLY) assert.equal(codeNeeded([f], "develop"), false, f);
  for (const f of ["apps/web/src/a.tsx", "package.json", "package-lock.json", ".github/workflows/checks.yml", "apps/web/.gitignore"]) {
    assert.equal(codeNeeded(["docs/a.md", f], "develop"), true, f);
  }
  assert.equal(codeNeeded([], "develop"), true);
});

test("0504 R3 apps/api/data/ · storybook/ 가 섞이면 문서뿐이어도 code 필요", async () => {
  const { codeNeeded } = await import("./code-needed.mjs");
  for (const f of ["apps/api/data/x.json", "apps/api/data/README.md", "storybook/a.stories.tsx", "storybook/README.md"]) {
    assert.equal(codeNeeded([f], "develop"), true, f);
    assert.equal(codeNeeded(["docs/a.md", f], "develop"), true, `섞임: ${f}`);
  }
});

test("0504 R4 main 대상 · 대상 없음은 문서뿐이어도 code 필요", async () => {
  const { codeNeeded } = await import("./code-needed.mjs");
  for (const base of ["main", "", undefined]) assert.equal(codeNeeded(["docs/a.md"], base), true, String(base));
});

const codeOf = (changed, env) =>
  inSandbox(changed, (sb) => {
    const r = sb.run(env, ["--plan"]);
    assert.equal(r.status, 0, r.out);
    return planOf(r.out).code;
  });
const DOCS = ["docs/a.md", ".gitignore"];

test("0504 R2 · R3 --plan: develop 대상 PR 은 조용한 파일뿐이면 code=0 · 코드 · 자료 · 스토리북이 섞이면 1", () => {
  assert.equal(codeOf(DOCS, DEVELOP_PR), "0");
  for (const f of ["apps/web/src/a.tsx", "apps/api/data/x.json", "storybook/a.stories.tsx", ".github/workflows/x.yml"]) assert.equal(codeOf([...DOCS, f], DEVELOP_PR), "1", f);
});

test("0504 R4 --plan: main 대상 PR · push · 로컬은 문서뿐이어도 code=1", () => {
  for (const env of [{ ...CI_PR, GITHUB_BASE_REF: "main" }, { CI: "true", GITHUB_EVENT_NAME: "push", GITHUB_REF: "refs/heads/main" }, {}]) {
    assert.equal(codeOf(DOCS, env), "1", JSON.stringify(env));
  }
});

test("0504 --plan: 판정 스크립트가 실패하면 code=1 (건너뛰지 않음)", () => {
  inSandbox(DOCS, (sb) => {
    writeFileSync(pathJoin(sb.root, ".agents", "scripts", "code-needed.mjs"), 'throw new Error("판정 실패");\n');
    const r = sb.run(DEVELOP_PR, ["--plan"]);
    assert.equal(planOf(r.out).code, "1", r.out);
  });
});

// checks.yml 의 작업 하나 (두 칸 들여 쓴 이름부터 다음 작업 앞까지)
const jobOf = (name) => {
  const m = new RegExp(`^  ${name}:\\n((?:(?:    .*)?\\n|  #.*\\n)*)`, "m").exec(WF("checks.yml"));
  assert.ok(m, `checks.yml 에 ${name} 작업이 있어야 함`);
  return m[1];
};
const ifOf = (name) => /^    if: (.*)$/m.exec(jobOf(name))?.[1] ?? "";

test("0504 R2 checks.yml: prep 가 code 를 내고 typecheck · lint · test 는 code 가 0 일 때만 건너뜀 · prep 가 실패해도 돎", () => {
  assert.match(jobOf("prep"), /^      code: \$\{\{ steps\.plan\.outputs\.code \}\}$/m);
  for (const job of ["typecheck", "lint", "test"]) {
    assert.match(jobOf(job), /^    needs: prep$/m, job);
    assert.ok(ifOf(job).includes("needs.prep.outputs.code != '0'"), `${job}: ${ifOf(job)}`);
    assert.ok(ifOf(job).includes("!cancelled()"), `${job}: ${ifOf(job)}`);
  }
});

test("0504 R2 · R5 checks.yml: harness 는 code 와 상관없이 늘 돌고 gate 는 그대로 모든 작업을 모음", () => {
  assert.ok(ifOf("harness"), "harness 의 if 를 읽어야 함");
  assert.doesNotMatch(jobOf("harness"), /outputs\.code|needs:/);
  assert.match(jobOf("gate"), /needs: \[prep, typecheck, lint, harness, test, /);
});
