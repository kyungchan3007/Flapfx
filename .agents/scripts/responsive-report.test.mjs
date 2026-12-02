// 반응형 점검 리포트 글 만들기 테스트 (작업 0430) — node --test .agents/scripts/responsive-report.test.mjs
//   정한 모양: buildResponsiveReport({ results, now, runUrl }) → { body, summary }
//   results = Playwright JSON 리포터 결과(객체) · 결과 파일이 없거나 읽지 못하면 null
import assert from "node:assert/strict";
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
  assert.equal(r.body.trim(), "✅ 2026-12-03 04:00 · 통과 12 / 12 · 걸린 시간 12분");
  assert.ok(!r.body.includes("@kyungchan3007"));
  assert.equal(typeof r.summary, "string");
  assert.ok(!r.summary.includes("\n"), "텔레그램 요약은 한 줄");
  assert.ok(r.summary.includes("통과 12 / 12"));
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
  assert.equal(head, "⚠️ 2026-12-03 04:00 · 실패 3 / 12");
  assert.match(r.body, /\/currencies.*320px.*파이어폭스.*가로 스크롤 발생: 340 > 320/);
  assert.match(r.body, /\/prices.*1280px.*크롬.*메뉴 '오늘 환율' 이 화면 밖/);
  assert.match(r.body, /\/prices.*1280px.*사파리.*메뉴 '통화' 이 화면 밖/);
  assert.ok(!r.body.includes("responsive.spec.ts:30"), "어긋난 내용은 첫 줄만");
  assert.ok(r.body.trimEnd().endsWith("@kyungchan3007"), "맨 끝에 담당자 알림");
  // 통과한 칸은 목록에 없음
  assert.ok(!/\/about.*(크롬|파이어폭스|사파리)/.test(r.body));
  assert.ok(r.summary.includes("실패 3 / 12"));
  assert.ok(!r.summary.includes("\n"));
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
  assert.equal(r.body.trim(), "✅ 2026-12-03 04:00 · 통과 3 / 3 · 걸린 시간 3분");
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
  assert.ok(r.summary.includes(RUN) || !r.summary.includes("\n"));
  assert.ok(!r.summary.includes("\n"));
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
