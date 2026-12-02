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

// ───────── 작업 0426: "지금 버전" 은 경고 범위에 드는 설치본만 · 없으면 닫힘 대기 ─────────
//   versions 입력: { 이름: [{ path: "node_modules/…/이름", version: "x.y.z" }, …] } (같은 이름 설치본 전부)
//   옛 모양 { 이름: "버전" } 도 그대로 받는다(범위가 없는 경고는 지금처럼 표시)
const MM_PATH = "node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch";
const installs = (...list) => list.map(([path, version]) => ({ path, version }));
const MM = installs(["node_modules/minimatch", "3.1.5"], [MM_PATH, "11.0.10"]);
const ranged = (number, name, severity, patched, range, scope = "development") => {
  const a = alert(number, name, severity, patched, scope);
  a.security_vulnerability.vulnerable_version_range = range;
  return a;
};
const build = (alerts, vers, extra = {}) => buildReport({ alerts, alertsError: null, audit: audit(0), previousComments: [], now: NOW, versions: vers, ...extra });
const rowOf = (r, name) => r.body.split("\n").find((l) => l.startsWith(`| ${name}`));

test("같은 이름 두 설치본(3.1.5 · 11.0.10) + 범위 >= 7.4.0, <= 11.0.7 → 범위 안이 없어 닫힘 대기", () => {
  const r = build([ranged(40, "minimatch", "high", "11.0.8", ">= 7.4.0, <= 11.0.7")], { minimatch: MM });
  const row = rowOf(r, "minimatch");
  assert.ok(row, "표에 행이 있다");
  assert.ok(row.includes("고침 · 경고 닫힘 대기"));
  assert.ok(!row.includes("3.1.5"), "범위 밖 설치본을 보여 주지 않는다");
  assert.ok(!row.includes("→"), "고칠 것처럼 표시하지 않는다");
  assert.ok(row.includes("/dependabot/40"));
});

test("닫힘 대기는 심각도 머리줄 개수에서 빠지고 '닫힘 대기 n' 으로 따로 센다", () => {
  const alerts = [
    ranged(40, "minimatch", "high", "11.0.8", ">= 7.4.0, <= 11.0.7"),
    ranged(41, "cross-spawn", "high", "7.1.0", ">= 7.0.0, < 7.1.0"),
    ranged(42, "lodash", "critical", "4.17.21", "< 4.17.21"),
  ];
  const r = build(alerts, { minimatch: MM, "cross-spawn": installs(["node_modules/cross-spawn", "7.1.2"]), lodash: installs(["node_modules/lodash", "4.17.20"]) });
  const head = r.body.split("\n")[0];
  assert.equal(head, "⚠️ 2026-12-03 07:00 · 심각 1 · 닫힘 대기 2");
  assert.ok(!head.includes("높음"));
  assert.ok(r.summary.includes("닫힘 대기 2"));
  assert.ok(r.body.includes("@kyungchan3007"));
  assert.match(rowOf(r, "lodash"), /4\.17\.20 *→ *4\.17\.21/);
});

test("모든 경고가 닫힘 대기면 머리줄 ✅ (npm audit 0)", () => {
  const alerts = [ranged(40, "minimatch", "high", "11.0.8", ">= 7.4.0, <= 11.0.7"), ranged(41, "cross-spawn", "high", "7.1.0", ">= 7.0.0, < 7.1.0")];
  const r = build(alerts, { minimatch: MM, "cross-spawn": installs(["node_modules/cross-spawn", "7.1.2"]) });
  const head = r.body.split("\n")[0];
  assert.ok(head.startsWith("✅ 2026-12-03 07:00"));
  assert.ok(head.includes("닫힘 대기 2"));
  assert.ok(!head.includes("⚠️"));
  assert.ok(!head.includes("높음") && !head.includes("심각"));
  assert.ok(r.summary.startsWith("✅"));
  // 닫힘 대기 행은 표에 남아 사람이 볼 수 있다
  assert.ok(rowOf(r, "minimatch").includes("닫힘 대기"));
});

test("범위 안 설치본이 하나면 그 버전만 표시 (범위 밖 3.1.5 는 빠짐)", () => {
  const r = build([ranged(43, "minimatch", "high", "11.0.8", ">= 7.4.0, <= 11.0.7")], { minimatch: installs(["node_modules/minimatch", "3.1.5"], [MM_PATH, "10.0.1"]) });
  const row = rowOf(r, "minimatch");
  assert.match(row, /10\.0\.1 *→ *11\.0\.8/);
  assert.ok(!row.includes("3.1.5"));
  assert.ok(!row.includes("닫힘 대기"));
  assert.match(r.body.split("\n")[0], /^⚠️ .*높음 1/);
  assert.ok(!r.body.split("\n")[0].includes("닫힘 대기"));
});

test("두 설치본 모두 범위 안이면 둘 다 표시 · 경로는 짧게 (node_modules 글자 없이)", () => {
  const two = installs(["node_modules/minimatch", "9.0.1"], [MM_PATH, "10.0.1"]);
  const r = build([ranged(44, "minimatch", "high", "11.0.8", ">= 7.4.0, <= 11.0.7")], { minimatch: two });
  const row = rowOf(r, "minimatch");
  assert.ok(row.includes("9.0.1") && row.includes("10.0.1"));
  assert.ok(row.includes("11.0.8"));
  assert.ok(row.includes("typescript-estree"), "어느 설치본인지 알 수 있는 짧은 경로");
  assert.ok(!row.includes("node_modules"), "경로를 줄여서 보여 준다");
  // 표 한 줄을 깨지 않는다
  assert.ok(row.startsWith("|") && row.endsWith("|") && !row.includes("\n"));
});

test("범위 경계: <= 는 같은 버전도 안 · < 는 같은 버전은 밖 · >= 는 같은 버전도 안", () => {
  const one = (v, range) => build([ranged(45, "pkg", "high", "9.9.9", range)], { pkg: installs(["node_modules/pkg", v]) });
  assert.ok(!rowOf(one("11.0.7", ">= 7.4.0, <= 11.0.7"), "pkg").includes("닫힘 대기")); // 11.0.7 안
  assert.ok(rowOf(one("11.0.8", ">= 7.4.0, <= 11.0.7"), "pkg").includes("닫힘 대기")); // 11.0.8 밖
  assert.ok(!rowOf(one("7.4.0", ">= 7.4.0, <= 11.0.7"), "pkg").includes("닫힘 대기")); // 7.4.0 안
  assert.ok(rowOf(one("7.3.9", ">= 7.4.0, <= 11.0.7"), "pkg").includes("닫힘 대기")); // 7.3.9 밖
  assert.ok(rowOf(one("7.5.0", ">= 7.4.0, < 7.5.0"), "pkg").includes("닫힘 대기")); // < 는 같은 버전 밖
  assert.ok(!rowOf(one("7.4.9", ">= 7.4.0, < 7.5.0"), "pkg").includes("닫힘 대기"));
  assert.ok(!rowOf(one("1.2.3", "< 2.0.0"), "pkg").includes("닫힘 대기")); // 하한 없는 범위
  assert.ok(rowOf(one("2.0.0", "< 2.0.0"), "pkg").includes("닫힘 대기"));
  assert.ok(!rowOf(one("1.0.0", "<= 1.0.0"), "pkg").includes("닫힘 대기")); // <= b 한 줄
});

test("버전 숫자는 글자가 아니라 숫자로 비교한다 (9 < 10)", () => {
  const one = (v) => build([ranged(46, "pkg", "high", "10.0.0", "< 10.0.0")], { pkg: installs(["node_modules/pkg", v]) });
  assert.ok(!rowOf(one("9.9.9"), "pkg").includes("닫힘 대기")); // 9.9.9 < 10.0.0 → 범위 안
  assert.ok(rowOf(one("10.0.1"), "pkg").includes("닫힘 대기"));
});

test("범위 해석 실패 · 범위 없음 → 지금처럼 표시 (닫힘 대기로 지어내지 않음)", () => {
  for (const range of ["대충 아무 글", "", undefined, "^1.2.3", ">= 1.0.0 || < 0.5.0"]) {
    const r = build([ranged(47, "minimatch", "high", "11.0.8", range)], { minimatch: MM });
    const row = rowOf(r, "minimatch");
    assert.ok(!row.includes("닫힘 대기"), `범위 ${JSON.stringify(range)} 는 해석 실패라 닫힘 대기가 아니다`);
    assert.ok(row.includes("11.0.8"));
    assert.match(r.body.split("\n")[0], /^⚠️ .*높음 1/);
    assert.ok(!r.body.split("\n")[0].includes("닫힘 대기"));
  }
  // 해석 실패면 범위로 거르지 못하므로 같은 이름 설치본을 모두 보여 준다
  const r = build([ranged(48, "minimatch", "high", "11.0.8", "대충 아무 글")], { minimatch: MM });
  const row = rowOf(r, "minimatch");
  assert.ok(row.includes("3.1.5") && row.includes("11.0.10"));
});

test("옛 모양 versions({ 이름: '버전' })도 받는다 · lockfile 에 없으면 '알 수 없음'", () => {
  const r = build([ranged(49, "lodash", "high", "4.17.21", "< 4.17.21")], { lodash: "4.17.20" });
  assert.match(rowOf(r, "lodash"), /4\.17\.20 *→ *4\.17\.21/);
  const none = build([ranged(50, "lodash", "high", "4.17.21", "< 4.17.21")], {});
  assert.ok(rowOf(none, "lodash").includes("알 수 없음"));
  assert.ok(!rowOf(none, "lodash").includes("닫힘 대기"));
  assert.match(none.body.split("\n")[0], /^⚠️ .*높음 1/);
});

test("닫힘 대기가 섞여도 새 경고 판정 · 경고 링크는 그대로", () => {
  const alerts = [ranged(40, "minimatch", "high", "11.0.8", ">= 7.4.0, <= 11.0.7"), ranged(42, "lodash", "high", "4.17.21", "< 4.17.21")];
  const r = build(alerts, { minimatch: MM, lodash: installs(["node_modules/lodash", "4.17.20"]) }, { previousComments: [`⚠️ 이전 [#40](${URL}/40)`] });
  assert.deepEqual(r.newAlertNumbers, [42]);
  assert.ok(rowOf(r, "minimatch").includes("/dependabot/40"));
  assert.ok(rowOf(r, "lodash").includes("새 경고"));
});

test("닫힘 대기 + npm audit 이 0 이 아니면 ✅ 가 아니다", () => {
  const r = build([ranged(40, "minimatch", "high", "11.0.8", ">= 7.4.0, <= 11.0.7")], { minimatch: MM }, { audit: audit(2) });
  assert.ok(!r.body.split("\n")[0].startsWith("✅"));
  assert.ok(r.body.includes("npm audit 2"));
});
