// flaky 판정 · 격리 목록 단위 테스트 (작업 0499 3단계 · 테스트 먼저 — flaky.mjs · flaky.json 구현 전에는 FAIL 이 정상)
//
// [계약] flaky.mjs (builder 가 만듦 · 이름 · 반환 모양을 바꾸려면 이 테스트 머리부터 고친다)
//   입력 report : playwright JSON 보고서 { suites: [{ file?, suites?: [...], specs: [{ title, file, tests: [{ projectName, status, results }] }] }] }
//     test.status 는 "expected"(통과) · "unexpected"(실패) · "flaky"(재시도 끝에 통과) · "skipped"
//   export function readQuarantine(path) → [{ spec, reason, until }]  (spec 은 파일 이름 · until 은 YYYY-MM-DD)
//     파일 없음 · 깨진 JSON · 배열 아님 · spec/reason 이 비었거나 until 이 날짜가 아니면 throw (격리 목록이 조용히 비면 안 됨)
//   export function flakyTests(report) → [{ spec, title, project }]  (status "flaky" 만 · 폴더는 떼고 파일 이름만 · 중첩 suites 도)
//   export function judge(report, quarantine, today) → { ok, unexpected, blocking, allowed, expired, lines }
//     unexpected : status "unexpected" 개수 · 있으면 ok false (flaky 가 아니라 실패)
//     blocking   : 격리 목록에 없거나 기한이 지난 spec 의 flaky 목록 · 있으면 ok false  (flaky 를 통과로 치지 않음)
//     allowed    : 기한 안 격리 spec 의 flaky 목록 (통과 · 알림)
//     expired    : 기한이 지난 격리 항목 (until 이 today 보다 앞) · 있으면 ok false (목록 정리 강제)
//     lines      : 한국어 설명 줄들 (blocking · expired 의 spec 이름 포함)
//   CLI: node .agents/scripts/flaky.mjs <보고서.json> [--today YYYY-MM-DD] → 판정 줄을 찍고 ok 아니면 종료 코드 1 · 보고서를 읽지 못하면 1
// [계약] .agents/flaky.json : 흔들리는 6건(flags · focus-reveal · back-to-top · home-carousel)을 사유 · 기한과 함께 올림
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as flaky from "./flaky.mjs";

const ROOT = new URL("../..", import.meta.url).pathname;
const t = (file, title, status, projectName = "넓은 화면") => ({ title, file, tests: [{ projectName, status, results: [] }] });
const report = (...specs) => ({ suites: [{ file: "x", suites: [{ file: "y", specs }], specs: [] }] });
const Q = (spec, until = "2026-12-31") => ({ spec, reason: "측정 중", until });
const TODAY = "2026-12-07";

test("flakyTests: flaky 만 · 파일 이름만 · 중첩 suites · 프로젝트 이름", () => {
  const r = report(t("e2e/a.spec.ts", "통과", "expected"), t("e2e/b.spec.ts", "흔들", "flaky", "휴대폰"), t("e2e/c.spec.ts", "실패", "unexpected"), t("e2e/d.spec.ts", "건너뜀", "skipped"));
  assert.deepEqual(flaky.flakyTests(r), [{ spec: "b.spec.ts", title: "흔들", project: "휴대폰" }]);
  assert.deepEqual(flaky.flakyTests({ suites: [] }), []);
});

test("judge: 모두 통과 → ok", () => {
  const j = flaky.judge(report(t("e2e/a.spec.ts", "a", "expected")), [], TODAY);
  assert.equal(j.ok, true);
  assert.equal(j.unexpected, 0);
  assert.deepEqual(j.blocking, []);
});

test("judge: 격리 목록 밖 flaky 는 실패 (통과로 치지 않음) · 줄에 spec 이름", () => {
  const j = flaky.judge(report(t("e2e/b.spec.ts", "흔들", "flaky")), [Q("other.spec.ts")], TODAY);
  assert.equal(j.ok, false);
  assert.deepEqual(j.blocking.map((x) => x.spec), ["b.spec.ts"]);
  assert.match(j.lines.join("\n"), /b\.spec\.ts/);
});

test("judge: 기한 안 격리 spec 의 flaky 는 통과 · allowed 에 올림", () => {
  const j = flaky.judge(report(t("e2e/b.spec.ts", "흔들", "flaky")), [Q("b.spec.ts")], TODAY);
  assert.equal(j.ok, true);
  assert.deepEqual(j.allowed.map((x) => x.spec), ["b.spec.ts"]);
  assert.deepEqual(j.blocking, []);
});

test("judge: 기한이 오늘이면 아직 안 지남 · 어제면 지남 → 그 spec 의 flaky 는 막고 항목 자체도 실패", () => {
  const today = flaky.judge(report(t("e2e/b.spec.ts", "흔들", "flaky")), [Q("b.spec.ts", TODAY)], TODAY);
  assert.equal(today.ok, true, "기한 당일은 안 지남");
  const late = flaky.judge(report(t("e2e/b.spec.ts", "흔들", "flaky")), [Q("b.spec.ts", "2026-12-06")], TODAY);
  assert.equal(late.ok, false);
  assert.deepEqual(late.blocking.map((x) => x.spec), ["b.spec.ts"]);
  assert.deepEqual(late.expired.map((x) => x.spec), ["b.spec.ts"]);
});

test("judge: 기한 지난 항목은 flaky 가 없어도 실패 (목록 정리 강제)", () => {
  const j = flaky.judge(report(t("e2e/a.spec.ts", "a", "expected")), [Q("b.spec.ts", "2026-01-01")], TODAY);
  assert.equal(j.ok, false);
  assert.deepEqual(j.expired.map((x) => x.spec), ["b.spec.ts"]);
  assert.match(j.lines.join("\n"), /b\.spec\.ts/);
});

test("judge: 실패(unexpected)는 격리 목록에 있어도 실패", () => {
  const j = flaky.judge(report(t("e2e/b.spec.ts", "깨짐", "unexpected")), [Q("b.spec.ts")], TODAY);
  assert.equal(j.ok, false);
  assert.equal(j.unexpected, 1);
});

function withFiles(files, fn) {
  const dir = mkdtempSync(join(tmpdir(), "hav-flaky-"));
  try {
    for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), typeof body === "string" ? body : JSON.stringify(body));
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("readQuarantine: 정상 목록 · 없음 · 깨짐 · 칸 빠짐은 throw", () => {
  withFiles({ "ok.json": [Q("a.spec.ts")], "bad.json": "{", "obj.json": {}, "noreason.json": [{ spec: "a.spec.ts", reason: "", until: "2026-12-31" }], "nodate.json": [{ spec: "a.spec.ts", reason: "r", until: "내일" }], "nospec.json": [{ reason: "r", until: "2026-12-31" }] }, (d) => {
    assert.deepEqual(flaky.readQuarantine(join(d, "ok.json")), [Q("a.spec.ts")]);
    for (const f of ["missing.json", "bad.json", "obj.json", "noreason.json", "nodate.json", "nospec.json"]) assert.throws(() => flaky.readQuarantine(join(d, f)), undefined, f);
  });
});

test("CLI: 통과는 0 · flaky(격리 밖)는 1 · 보고서 없음은 1", () => {
  withFiles({ "r-ok.json": report(t("e2e/a.spec.ts", "a", "expected")), "r-flaky.json": report(t("e2e/b.spec.ts", "b", "flaky")) }, (d) => {
    const run = (...a) => spawnSync(process.execPath, [join(ROOT, ".agents", "scripts", "flaky.mjs"), ...a, "--today", TODAY], { cwd: ROOT, encoding: "utf8" });
    assert.equal(run(join(d, "r-ok.json")).status, 0);
    const bad = run(join(d, "r-flaky.json"));
    assert.equal(bad.status, 1);
    assert.match(`${bad.stdout}${bad.stderr}`, /b\.spec\.ts/);
    assert.equal(run(join(d, "nope.json")).status, 1);
  });
});

test("격리 목록(.agents/flaky.json): 흔들리는 6건 · 사유 · 기한 · 실제 spec 파일 · 기한은 두 달 안", () => {
  const list = flaky.readQuarantine(join(ROOT, ".agents", "flaky.json"));
  assert.deepEqual(list.map((x) => x.spec).sort(), ["back-to-top.spec.ts", "flags.spec.ts", "flights-redesign.spec.ts", "flights-window.spec.ts", "focus-reveal.spec.ts", "home-carousel.spec.ts"]);
  const hasWeb = existsSync(join(ROOT, "apps", "web", "e2e"));
  for (const x of list) {
    assert.ok(x.reason.length >= 5, `${x.spec}: 사유`);
    assert.ok(x.until >= TODAY && x.until <= "2027-02-07", `${x.spec}: 기한 ${x.until} 은 오늘부터 두 달 안`);
    if (hasWeb) assert.ok(existsSync(join(ROOT, "apps", "web", "e2e", x.spec)), `${x.spec} 파일 없음`);
  }
});

test("보고 연결: playwright 가 JSON 보고서를 남기고 · 게이트가 flaky 판정을 부름 · 판정은 flaky 를 통과로 치지 않음", () => {
  const cfg = readFileSync(join(ROOT, "apps", "web", "playwright.config.ts"), "utf8");
  assert.match(cfg, /\["json"/, "playwright.config.ts 에 json 보고서");
  const sh = readFileSync(join(ROOT, ".agents", "checks.sh"), "utf8");
  assert.match(sh, /flaky\.mjs/, "checks.sh 가 flaky.mjs 를 부름");
});

test("CLI: --today 없이도 보고서 경로를 읽음 (checks.sh 가 이렇게 부름)", () => {
  withFiles({ "r-ok.json": report(t("e2e/a.spec.ts", "a", "expected")) }, (d) => {
    const r = spawnSync(process.execPath, [join(ROOT, ".agents", "scripts", "flaky.mjs"), join(d, "r-ok.json")], { cwd: ROOT, encoding: "utf8" });
    assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
  });
});
