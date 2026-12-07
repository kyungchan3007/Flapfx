// 실패 spec 목록 글 단위 테스트 (작업 0499 5단계 · 테스트 먼저 — e2e-failures.mjs 구현 전에는 FAIL 이 정상)
//
// [계약] e2e-failures.mjs (develop-e2e.yml 이 텔레그램 글을 만들 때 부름)
//   export function failureText(report, { runUrl, title })  → 한국어 글 한 덩어리
//     report : playwright JSON 보고서 (flaky.test.mjs 머리 주석과 같은 모양)
//     글 안에: title(없으면 "develop 전체 e2e 실패") · 실패(unexpected) spec 이름(중복 없이 이름순) · 흔들림(flaky) spec 이름 · runUrl
//     실패 · 흔들림이 하나도 없으면 실패 자리에 "실패한 spec 을 보고서에서 찾지 못함" 한 줄 (보고서가 비어도 알림이 비지 않게)
//     보고서가 객체가 아니면(깨짐) throw 하지 않고 같은 한 줄 + runUrl
//   CLI: node .agents/scripts/e2e-failures.mjs <보고서.json> <실행 주소> → 글을 stdout 으로 · 보고서를 못 읽어도 종료 코드 0 (알림은 막지 않음)
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as mod from "./e2e-failures.mjs";

const ROOT = new URL("../..", import.meta.url).pathname;
const t = (file, title, status, projectName = "넓은 화면") => ({ title, file, tests: [{ projectName, status, results: [] }] });
const report = (...specs) => ({ suites: [{ file: "x", suites: [{ file: "y", specs }], specs: [] }] });
const URL_ = "https://github.com/o/r/actions/runs/1";

test("실패 · 흔들림 spec 이름 · 실행 주소가 글에 들어감 (중복 없이)", () => {
  const text = mod.failureText(report(t("e2e/b.spec.ts", "깨짐", "unexpected"), t("e2e/b.spec.ts", "깨짐2", "unexpected", "휴대폰"), t("e2e/a.spec.ts", "a", "expected"), t("e2e/c.spec.ts", "흔들", "flaky")), { runUrl: URL_ });
  assert.match(text, /b\.spec\.ts/);
  assert.equal(text.match(/b\.spec\.ts/g).length, 1, "같은 spec 은 한 번");
  assert.match(text, /c\.spec\.ts/);
  assert.doesNotMatch(text, /a\.spec\.ts/, "통과한 spec 은 없음");
  assert.ok(text.includes(URL_));
  assert.match(text, /develop 전체 e2e 실패/);
  assert.match(text, /[가-힣]/);
});

test("제목 지정 · 실패 spec 이름순", () => {
  const text = mod.failureText(report(t("e2e/z.spec.ts", "z", "unexpected"), t("e2e/m.spec.ts", "m", "unexpected")), { runUrl: URL_, title: "제목 하나" });
  assert.match(text, /제목 하나/);
  assert.ok(text.indexOf("m.spec.ts") < text.indexOf("z.spec.ts"));
});

test("실패가 하나도 없거나 보고서가 깨져도 한 줄 + 실행 주소 (throw 안 함)", () => {
  for (const r of [report(t("e2e/a.spec.ts", "a", "expected")), { suites: [] }, null, "깨짐"]) {
    const text = mod.failureText(r, { runUrl: URL_ });
    assert.match(text, /찾지 못함/);
    assert.ok(text.includes(URL_));
  }
});

test("CLI: 글을 출력 · 보고서를 못 읽어도 종료 코드 0", () => {
  const dir = mkdtempSync(join(tmpdir(), "hav-fail-"));
  try {
    writeFileSync(join(dir, "r.json"), JSON.stringify(report(t("e2e/b.spec.ts", "깨짐", "unexpected"))));
    const run = (p) => spawnSync(process.execPath, [join(ROOT, ".agents", "scripts", "e2e-failures.mjs"), p, URL_], { cwd: ROOT, encoding: "utf8" });
    const ok = run(join(dir, "r.json"));
    assert.equal(ok.status, 0);
    assert.match(ok.stdout, /b\.spec\.ts/);
    const missing = run(join(dir, "nope.json"));
    assert.equal(missing.status, 0);
    assert.ok(missing.stdout.includes(URL_));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
