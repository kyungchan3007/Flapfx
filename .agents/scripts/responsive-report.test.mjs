// 반응형 점검 리포트 글 만들기 테스트 (작업 0430) — node --test .agents/scripts/responsive-report.test.mjs
//   정한 모양: buildResponsiveReport({ results, now, runUrl }) → { body, summary }
//   results = Playwright JSON 리포터 결과(객체) · 결과 파일이 없거나 읽지 못하면 null
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { buildResponsiveReport } from "./responsive-report.mjs";

const NOW = new Date("2026-12-02T19:00:00Z"); // 한국 시간 2026-12-03 04:00
const RUN = "https://github.com/kyungchan3007/agents-auto-web/actions/runs/123456";

// Playwright JSON 리포터의 실제 모양(작게): suites(파일) → suites(describe: 폭) → specs(제목) → tests(브라우저) → results
const ANSI = String.fromCharCode(27);
function spec(path, tests) {
  return { title: `${path} — 가로로 넘치지 않음 · 메뉴 전부가 화면 안에 보임`, ok: tests.every((t) => t.status !== "unexpected"), tests };
}
const pass = (projectName) => ({ projectName, status: "expected", results: [{ status: "passed", duration: 900, errors: [] }] });
const fail = (projectName, message, tries = 1) => ({
  projectName,
  status: "unexpected",
  results: Array.from({ length: tries }, () => ({ status: "failed", duration: 900, error: { message }, errors: [{ message }] })),
});
const flaky = (projectName) => ({
  projectName,
  status: "flaky",
  results: [{ status: "failed", duration: 900, error: { message: "첫 시도 실패" }, errors: [{ message: "첫 시도 실패" }] }, { status: "passed", duration: 800, errors: [] }],
});
function report(widths, { durationMs = 12 * 60_000, errors = [] } = {}) {
  const all = Object.values(widths).flatMap((specs) => specs.flatMap((s) => s.tests));
  const count = (st) => all.filter((t) => t.status === st).length;
  return {
    config: {},
    suites: [{ title: "responsive.spec.ts", file: "responsive.spec.ts", suites: Object.entries(widths).map(([w, specs]) => ({ title: `${w}px`, file: "responsive.spec.ts", specs })) }],
    errors,
    stats: { startTime: "2026-12-02T18:48:00.000Z", duration: durationMs, expected: count("expected"), skipped: count("skipped"), unexpected: count("unexpected"), flaky: count("flaky") },
  };
}
const PROJECTS = ["크롬", "파이어폭스", "사파리"];
const allPass = (path) => spec(path, PROJECTS.map(pass));

test("성공: 한 줄 머리 · 통과 수 / 전체 · 걸린 시간(분) · 담당자 알림 없음", () => {
  const results = report({ 320: [allPass("/"), allPass("/about")], 1280: [allPass("/"), allPass("/about")] }, { durationMs: 12 * 60_000 });
  const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
  assert.equal(r.body.split("\n")[0], "✅ 2026-12-03 04:00 · 통과 12 / 12 · 걸린 시간 12분");
  assert.ok(!r.body.includes("@kyungchan3007"));
  assert.equal(typeof r.summary, "string");
  assert.ok(r.summary.split("\n")[0].includes("통과 12 / 12"));
});

test("시각은 실제 실행 시각을 한국 시간으로 (UTC 15시 이후는 다음 날)", () => {
  const results = report({ 320: [allPass("/")] }, { durationMs: 60_000 });
  const r = buildResponsiveReport({ results, now: new Date("2026-12-02T15:00:00Z"), runUrl: RUN });
  assert.ok(r.body.startsWith("✅ 2026-12-03 00:00 ·"), r.body);
  const r2 = buildResponsiveReport({ results, now: new Date("2026-12-02T14:59:00Z"), runUrl: RUN });
  assert.ok(r2.body.startsWith("✅ 2026-12-02 23:59 ·"), r2.body);
});

test("실패(여러 개): 머리 · 실패 목록(페이지 · 폭 · 브라우저 · 어긋난 내용 한 줄) · 담당자 알림", () => {
  const results = report({
    320: [spec("/currencies", [pass("크롬"), fail("파이어폭스", "가로 스크롤 발생: 340 > 320\n  at responsive.spec.ts:30"), pass("사파리")]), allPass("/")],
    1280: [spec("/prices", [fail("크롬", "메뉴 '오늘 환율' 이 화면 밖"), pass("파이어폭스"), fail("사파리", "메뉴 '통화' 이 화면 밖")])],
  });
  const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
  const [head] = r.body.split("\n");
  assert.equal(head, "⚠️ 2026-12-03 04:00 · 실패 3 / 9");
  assert.match(r.body, /\/currencies.*320px.*파이어폭스.*가로 스크롤 발생: 340 > 320/);
  assert.match(r.body, /\/prices.*1280px.*크롬.*메뉴 '오늘 환율' 이 화면 밖/);
  assert.match(r.body, /\/prices.*1280px.*사파리.*메뉴 '통화' 이 화면 밖/);
  assert.ok(!r.body.includes("responsive.spec.ts:30"), "어긋난 내용은 첫 줄만");
  assert.ok(r.body.trimEnd().endsWith("@kyungchan3007"), "맨 끝에 담당자 알림");
  // 통과한 칸은 목록에 없음
  assert.ok(!/\/about.*(크롬|파이어폭스|사파리)/.test(r.body));
  assert.ok(r.summary.split("\n")[0].includes("실패 3 / 9"));
});

test("실패 한 줄 하나가 한 칸 — 같은 실패 칸이 두 번 나오지 않음(재시도 2회 실패도 1건)", () => {
  const results = report({ 320: [spec("/flights", [fail("크롬", "넘침", 2), pass("파이어폭스"), pass("사파리")])] });
  const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
  assert.ok(r.body.startsWith("⚠️ 2026-12-03 04:00 · 실패 1 / 3"));
  assert.equal(r.body.split("\n").filter((l) => l.includes("/flights")).length, 1);
});

test("재시도로 통과(flaky)한 칸은 통과로 셈 · 실패 목록에 없음", () => {
  const results = report({ 320: [spec("/calc", [flaky("크롬"), pass("파이어폭스"), pass("사파리")])] }, { durationMs: 3 * 60_000 });
  const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
  assert.equal(r.body.split("\n")[0], "✅ 2026-12-03 04:00 · 통과 3 / 3 · 걸린 시간 3분");
});

test("어긋난 내용의 색 코드(ANSI)는 지움 · 파이프는 표를 깨지 않게 처리", () => {
  const msg = `${ANSI}[31mExpected: <= 320${ANSI}[39m | Received: 340`;
  const results = report({ 320: [spec("/about", [fail("크롬", msg), pass("파이어폭스"), pass("사파리")])] });
  const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
  assert.ok(!r.body.includes(ANSI), "ANSI 색 코드 남음");
  assert.ok(r.body.includes("Expected: <= 320"));
});

test("걸린 시간은 분 단위 반올림 · 1분 미만도 최소 1분", () => {
  const mk = (ms) => buildResponsiveReport({ results: report({ 320: [allPass("/")] }, { durationMs: ms }), now: NOW, runUrl: RUN }).body;
  assert.ok(mk(8 * 60_000 + 10_000).includes("걸린 시간 8분"));
  assert.ok(mk(8 * 60_000 + 40_000).includes("걸린 시간 9분"));
  assert.ok(mk(20_000).includes("걸린 시간 1분"));
});

test("결과 파일 없음(null): 끝나지 못함 머리 + 실행 링크 · 담당자 알림 · 숫자 지어내지 않음", () => {
  const r = buildResponsiveReport({ results: null, now: NOW, runUrl: RUN });
  assert.ok(r.body.startsWith("⛔ 2026-12-03 04:00 · 점검이 끝나지 못함(시간 초과 등)"), r.body);
  assert.ok(r.body.includes(RUN));
  assert.ok(r.body.includes("@kyungchan3007"));
  assert.ok(!/통과 \d|실패 \d|걸린 시간/.test(r.body), "받지 못한 숫자는 쓰지 않음");
  assert.ok(r.summary.includes("끝나지 못함"));
  assert.ok(r.summary.split("\n")[0].includes("끝나지 못함"));
});

test("결과가 깨졌거나 비어 있어도(빈 객체 · 점검 0건) 끝나지 못함으로 처리 — 통과로 오해하지 않음", () => {
  for (const results of [{}, { suites: [], stats: {} }, report({})]) {
    const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
    assert.ok(r.body.startsWith("⛔ "), JSON.stringify(results) + " → " + r.body);
  }
});

test("점검 도중 전역 오류(errors 있음 · 결과 일부)는 끝나지 못함 + 실행 링크", () => {
  const results = report({ 320: [allPass("/")] }, { errors: [{ message: "Timed out" }] });
  const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
  assert.ok(r.body.startsWith("⛔ "), r.body);
  assert.ok(r.body.includes(RUN));
});

test("실패가 있고 전역 오류도 있으면 끝나지 못함이 먼저(머리 ⛔) · 실패 목록도 남김", () => {
  const results = report({ 320: [spec("/", [fail("크롬", "넘침"), pass("파이어폭스"), pass("사파리")])] }, { errors: [{ message: "Timed out" }] });
  const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN });
  assert.ok(r.body.startsWith("⛔ "), r.body);
  assert.ok(r.body.includes("넘침"));
});

// ── 접근성 줄 (작업 0470) ──
//   buildResponsiveReport 의 입력에 axe 추가: [{ page, width, violations: [{ id, targets }] }] · 없으면 null
//   위반 수 = (페이지, 규칙) 쌍의 수 — 같은 페이지의 같은 규칙이 두 폭에서 나와도 1 · 규칙은 많은 것부터
//   CLI 는 결과 JSON 옆 axe/ 폴더의 *.json 을 읽음 (responsive.yml 을 바꾸지 않아도 되게)
const OK_RESULTS = () => report({ 320: [allPass("/")] }, { durationMs: 60_000 });
const scan = (page, width, ...ids) => ({ page, width, violations: ids.map((id) => ({ id, targets: ["main > p"] })) });
const CLEAN = [scan("/", 375), scan("/", 1280), scan("/prices", 375)];
const DIRTY = [scan("/", 375), scan("/prices", 375, "color-contrast", "region"), scan("/prices", 1280, "color-contrast"), scan("/calc", 1280, "color-contrast")];
const DIRTY_LINE = "접근성 위반 3 (color-contrast 2 · region 1) · 페이지 /prices, /calc";

function hasLine(r, line) {
  assert.equal(r.body.split("\n").filter((l) => l === line).length, 1, `본문에 "${line}" 한 줄: ${r.body}`);
  assert.equal(r.summary.split("\n").filter((l) => l.includes("접근성")).join(), line, `텔레그램 요약: ${r.summary}`);
}

test("접근성: 결과 있고 위반 0 → '접근성 위반 0'", () => {
  hasLine(buildResponsiveReport({ results: OK_RESULTS(), now: NOW, runUrl: RUN, axe: CLEAN }), "접근성 위반 0");
});

test("접근성: 위반 있음 → 수 · 규칙별 수 · 페이지 · 점검 성공 머리는 그대로 · 담당자 알림 없음", () => {
  const r = buildResponsiveReport({ results: OK_RESULTS(), now: NOW, runUrl: RUN, axe: DIRTY });
  hasLine(r, DIRTY_LINE);
  assert.ok(r.body.startsWith("✅ "), r.body);
  assert.ok(!r.body.includes("@kyungchan3007"));
});

test("접근성: 결과 없음(null · 빈 목록) → '접근성 결과 없음' · 위반 0 으로 쓰지 않음", () => {
  for (const axe of [null, undefined, []]) hasLine(buildResponsiveReport({ results: OK_RESULTS(), now: NOW, runUrl: RUN, axe }), "접근성 결과 없음");
});

test("접근성: 반응형 실패 · 끝나지 못함 리포트에도 같은 한 줄 · 담당자 알림은 맨 끝", () => {
  const failedRun = report({ 320: [spec("/", [fail("크롬", "넘침")])] });
  for (const results of [failedRun, null]) {
    const r = buildResponsiveReport({ results, now: NOW, runUrl: RUN, axe: DIRTY });
    hasLine(r, DIRTY_LINE);
    assert.ok(r.body.trimEnd().endsWith("@kyungchan3007"), r.body);
  }
});

function runCli(axeFiles) {
  const base = join(process.cwd(), ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "resp-report-"));
  try {
    writeFileSync(join(dir, "responsive.json"), JSON.stringify(OK_RESULTS()));
    if (axeFiles) {
      mkdirSync(join(dir, "axe"));
      for (const [name, text] of Object.entries(axeFiles)) writeFileSync(join(dir, "axe", name), text);
    }
    execFileSync(process.execPath, [join(import.meta.dirname, "responsive-report.mjs"), join(dir, "responsive.json"), dir], { stdio: "ignore" });
    return { body: readFileSync(join(dir, "body.md"), "utf8"), summary: readFileSync(join(dir, "summary.txt"), "utf8") };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("접근성 CLI: 결과 JSON 옆 axe/*.json 을 모아 한 줄 · 깨진 파일은 건너뜀", () => {
  const files = Object.fromEntries(DIRTY.map((s, i) => [`${i}.json`, JSON.stringify(s)]));
  hasLine(runCli({ ...files, "broken.json": "{" }), DIRTY_LINE);
});

test("접근성 CLI: axe 폴더가 없거나 읽을 파일이 없으면 '접근성 결과 없음'", () => {
  hasLine(runCli(null), "접근성 결과 없음");
  hasLine(runCli({ "broken.json": "{" }), "접근성 결과 없음");
});
