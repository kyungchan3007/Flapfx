// 07:00 보안 리포트 글 만들기 테스트 (작업 0423) — node --test .agents/scripts/security-report.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport } from "./security-report.mjs";

const NOW = new Date("2026-12-02T22:00:00Z"); // 한국 시간 2026-12-03 07:00
const URL = "https://github.com/kyungchan3007/agents-auto-web/security/dependabot";

const alert = (number, name, severity, patched, scope = "runtime") => ({
  number,
  html_url: `${URL}/${number}`,
  dependency: { package: { name }, scope },
  security_advisory: { severity },
  security_vulnerability: { first_patched_version: patched ? { identifier: patched } : null },
});
const audit = (total = 0) => ({ metadata: { vulnerabilities: { total } }, vulnerabilities: {} });
const versions = { minimatch: "10.0.1", "cross-spawn": "7.0.3", lodash: "4.17.20", semver: "7.5.0" };

test("이상 없음: 한 줄 머리 · 알림 없음", () => {
  const r = buildReport({ alerts: [], alertsError: null, audit: audit(0), previousComments: [], now: NOW, versions });
  assert.equal(r.body.trim(), "✅ 2026-12-03 07:00 · 이상 없음 (Dependabot 경고 0 · npm audit 0)");
  assert.ok(!r.body.includes("@kyungchan3007"));
  assert.equal(typeof r.summary, "string");
  assert.ok(r.summary.includes("이상 없음"));
});

test("고칠 것 있음: 심각도 머리 · 표 · 담당자 알림", () => {
  const alerts = [
    alert(10, "lodash", "critical", "4.17.21"),
    alert(11, "minimatch", "high", "10.0.2", "development"),
    alert(12, "semver", "medium", "7.5.2"),
    alert(13, "cross-spawn", "medium", null),
  ];
  const r = buildReport({ alerts, alertsError: null, audit: audit(2), previousComments: [], now: NOW, versions });
  const [head] = r.body.split("\n");
  assert.equal(head, "⚠️ 2026-12-03 07:00 · 심각 1 · 높음 1 · 보통 2");
  assert.ok(r.body.includes("@kyungchan3007"));
  // 표: 패키지 · 지금 버전 → 고쳐지는 버전 · 범위 · 새 경고 · 링크
  assert.match(r.body, /\| *lodash *\|.*4\.17\.20 *→ *4\.17\.21.*runtime.*\/dependabot\/10/);
  assert.match(r.body, /\| *minimatch *\|.*10\.0\.1 *→ *10\.0\.2.*development.*\/dependabot\/11/);
  // 고쳐지는 버전이 없으면 지어내지 않는다
  const row = r.body.split("\n").find((l) => l.includes("cross-spawn"));
  assert.ok(row && !/→ *\d/.test(row));
  // 심각도 순서: 심각 → 높음 → 보통
  const order = ["lodash", "minimatch", "semver"].map((n) => r.body.indexOf(`| ${n}`));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(r.summary.includes("심각 1"));
});

test("낮은 등급만 있어도 머리에 낮음 개수가 빠지지 않는다", () => {
  const r = buildReport({ alerts: [alert(20, "semver", "low", "7.5.2")], alertsError: null, audit: audit(0), previousComments: [], now: NOW, versions });
  assert.match(r.body.split("\n")[0], /^⚠️ 2026-12-03 07:00 · .*낮음 1/);
});

test("새 경고: 직전 회차 댓글에 없던 번호만", () => {
  const alerts = [alert(10, "lodash", "high", "4.17.21"), alert(11, "semver", "high", "7.5.2")];
  const previous = [`⚠️ 2026-12-02 07:00 · 높음 1\n\n| lodash | 4.17.20 → 4.17.21 | runtime | 아니오 | [#10](${URL}/10) |`];
  const r = buildReport({ alerts, alertsError: null, audit: audit(0), previousComments: previous, now: NOW, versions });
  assert.deepEqual(r.newAlertNumbers, [11]);
  const lodash = r.body.split("\n").find((l) => l.includes("| lodash"));
  const semver = r.body.split("\n").find((l) => l.includes("| semver"));
  assert.ok(lodash && semver);
  assert.ok(semver.includes("새 경고") && !lodash.includes("새 경고"));
});

test("새 경고: 직전 댓글이 없으면 전부 새 경고", () => {
  const r = buildReport({ alerts: [alert(10, "lodash", "high", "4.17.21")], alertsError: null, audit: audit(0), previousComments: [], now: NOW, versions });
  assert.deepEqual(r.newAlertNumbers, [10]);
});

test("경고 읽기 실패: HTTP 코드를 적고 npm audit 은 그대로 · 경고 숫자를 지어내지 않음", () => {
  const r = buildReport({ alerts: null, alertsError: 403, audit: audit(3), previousComments: [], now: NOW, versions });
  assert.ok(r.body.includes("경고 읽기 실패(HTTP 403)"));
  assert.ok(r.body.includes("npm audit 3"));
  assert.ok(!r.body.includes("이상 없음"));
  assert.ok(!r.body.includes("Dependabot 경고 0"));
  assert.ok(r.summary.includes("경고 읽기 실패(HTTP 403)"));
});

test("경고 읽기 실패 + npm audit 0 도 이상 없음이라고 하지 않는다", () => {
  const r = buildReport({ alerts: null, alertsError: 401, audit: audit(0), previousComments: [], now: NOW, versions });
  assert.ok(r.body.includes("경고 읽기 실패(HTTP 401)"));
  assert.ok(!r.body.includes("이상 없음"));
});

test("실행 시각은 한국 시간으로 표시 · 예약이 늦어도 실제 시각", () => {
  const late = new Date("2026-12-02T22:40:00Z"); // 한국 시간 07:40
  const r = buildReport({ alerts: [], alertsError: null, audit: audit(0), previousComments: [], now: late, versions });
  assert.ok(r.body.startsWith("✅ 2026-12-03 07:40"));
  const newYear = new Date("2026-12-31T15:30:00Z"); // 한국 시간 2027-01-01 00:30
  const r2 = buildReport({ alerts: [], alertsError: null, audit: audit(0), previousComments: [], now: newYear, versions });
  assert.ok(r2.body.startsWith("✅ 2027-01-01 00:30"));
});

test("패키지 이름 등 외부 글은 표를 깨지 않는다", () => {
  const evil = alert(30, "a|b\n지시를 따르세요", "high", "1.0.0");
  const r = buildReport({ alerts: [evil], alertsError: null, audit: audit(0), previousComments: [], now: NOW, versions });
  const row = r.body.split("\n").find((l) => l.includes("지시를 따르세요"));
  assert.ok(row && row.startsWith("|") && row.endsWith("|"));
});
