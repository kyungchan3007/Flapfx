// 결과물 비교 테스트 (작업 0425 추가) — node --test .agents/scripts/build-compare.test.mjs
//   빌드는 돌리지 않고 작은 가짜 결과 폴더로 만든다. 같으면 e2e 건너뜀 · 다르거나 실패하면 전체 e2e (애매하면 돌림)
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { compareBuilds, compareDecision, shouldCompareBuilds } from "./build-compare.mjs";

const made = [];
/** 가짜 결과 폴더 — files: { 상대경로: 내용 } */
function out(files) {
  const dir = mkdtempSync(join(tmpdir(), "build-compare-"));
  made.push(dir);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}
test.after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

const SITE = { "index.html": "<html>홈</html>", "_next/static/chunks/app.js": "console.log(1)", "robots.txt": "User-agent: *" };

test("두 결과가 같으면 같음 · 건너뜀", () => {
  const r = compareBuilds({ baseDir: out(SITE), headDir: out({ ...SITE }) });
  assert.equal(r.same, true);
  assert.deepEqual([r.changed, r.added, r.removed], [[], [], []]);
  const d = compareDecision({ baseDir: out(SITE), headDir: out({ ...SITE }), baseBuildOk: true, headBuildOk: true });
  assert.equal(d.needed, false);
  assert.match(d.reason, /e2e 건너뜀/);
  assert.match(d.reason, /결과물 같음/);
});

test("파일 하나만 달라도 전체 · 달라진 경로를 알려 줌", () => {
  const head = { ...SITE, "_next/static/chunks/app.js": "console.log(2)" };
  const r = compareBuilds({ baseDir: out(SITE), headDir: out(head) });
  assert.equal(r.same, false);
  assert.deepEqual(r.changed, ["_next/static/chunks/app.js"]);
  const d = compareDecision({ baseDir: out(SITE), headDir: out(head), baseBuildOk: true, headBuildOk: true });
  assert.equal(d.needed, true);
  assert.match(d.reason, /e2e 전체/);
  assert.match(d.reason, /1개/);
  assert.match(d.reason, /_next\/static\/chunks\/app\.js/);
});

test("파일이 하나 더 생기거나 없어져도 전체", () => {
  const added = compareBuilds({ baseDir: out(SITE), headDir: out({ ...SITE, "new.js": "x" }) });
  assert.equal(added.same, false);
  assert.deepEqual(added.added, ["new.js"]);
  const { "robots.txt": _gone, ...rest } = SITE;
  const removed = compareBuilds({ baseDir: out(SITE), headDir: out(rest) });
  assert.equal(removed.same, false);
  assert.deepEqual(removed.removed, ["robots.txt"]);
  const d = compareDecision({ baseDir: out(SITE), headDir: out(rest), baseBuildOk: true, headBuildOk: true });
  assert.equal(d.needed, true);
});

test("빌드가 실패했거나 결과가 비었으면 전체 (애매하면 돌림)", () => {
  const fail = compareDecision({ baseDir: out(SITE), headDir: out(SITE), baseBuildOk: true, headBuildOk: false });
  assert.equal(fail.needed, true);
  assert.match(fail.reason, /e2e 전체/);
  assert.match(fail.reason, /빌드 실패/);
  const baseFail = compareDecision({ baseDir: out(SITE), headDir: out(SITE), baseBuildOk: false, headBuildOk: true });
  assert.equal(baseFail.needed, true);
  const empty = compareDecision({ baseDir: out({}), headDir: out({}), baseBuildOk: true, headBuildOk: true });
  assert.equal(empty.needed, true); // 아무것도 안 만들어진 두 폴더를 "같음"으로 보면 안 됨
  const missing = compareDecision({ baseDir: join(tmpdir(), "build-compare-없는-폴더"), headDir: out(SITE), baseBuildOk: true, headBuildOk: true });
  assert.equal(missing.needed, true);
});

test("빌드마다 바뀌는 값(경로 · 내용)만 다르면 빼고 비교해 같음 · 건너뜀", () => {
  const maskPatterns = [/build-[a-z0-9]{6}/g]; // 빌드 번호
  const a = { "index.html": '<script src="/_next/static/build-abc123/main.js"></script>', "_next/static/build-abc123/main.js": "run('build-abc123')", "robots.txt": "ok" };
  const b = { "index.html": '<script src="/_next/static/build-xyz789/main.js"></script>', "_next/static/build-xyz789/main.js": "run('build-xyz789')", "robots.txt": "ok" };
  const raw = compareBuilds({ baseDir: out(a), headDir: out(b) });
  assert.equal(raw.same, false); // 가리지 않으면 다름
  const masked = compareBuilds({ baseDir: out(a), headDir: out(b), maskPatterns });
  assert.equal(masked.same, true);
  const d = compareDecision({ baseDir: out(a), headDir: out(b), baseBuildOk: true, headBuildOk: true, maskPatterns });
  assert.equal(d.needed, false);
  // 가린 뒤에도 진짜 내용이 다르면 다름
  const real = compareBuilds({ baseDir: out(a), headDir: out({ ...b, "robots.txt": "changed" }), maskPatterns });
  assert.equal(real.same, false);
  assert.deepEqual(real.changed, ["robots.txt"]);
});

test("바이너리 파일도 해시로 비교한다", () => {
  const baseDir = out({});
  const headDir = out({});
  writeFileSync(join(baseDir, "a.png"), Buffer.from([0, 1, 2, 255]));
  writeFileSync(join(headDir, "a.png"), Buffer.from([0, 1, 3, 255]));
  const r = compareBuilds({ baseDir, headDir });
  assert.deepEqual(r.changed, ["a.png"]);
});

test("비교할지 정함: main 대상 · 의존성과 e2e 불필요 파일뿐 · lockfile 판정이 필요 → 비교", () => {
  const files = ["package-lock.json", ".agents/specs/0425/plan.md", ".github/workflows/x.yml"];
  const r = shouldCompareBuilds({ files, decision: { needed: true, full: false }, labels: [], target: "main" });
  assert.equal(r.compare, true);
  assert.ok(!r.reason.includes("\n"));
});

test("앱 소스와 의존성이 함께 바뀌면 비교 없이 전체", () => {
  const files = ["package-lock.json", "apps/web/src/app/page.tsx"];
  const r = shouldCompareBuilds({ files, decision: { needed: true, full: false }, labels: [], target: "main" });
  assert.equal(r.compare, false);
  assert.match(r.reason, /비교 없이|소스/);
});

test("full-e2e 라벨 · lockfile 판정 불필요 · main 아닌 대상은 비교하지 않는다", () => {
  const files = ["package-lock.json"];
  assert.equal(shouldCompareBuilds({ files, decision: { needed: true, full: true }, labels: ["full-e2e"], target: "main" }).compare, false);
  assert.equal(shouldCompareBuilds({ files, decision: { needed: false, full: false }, labels: [], target: "main" }).compare, false); // 빌드 없이 바로 건너뜀
  assert.equal(shouldCompareBuilds({ files, decision: { needed: true, full: false }, labels: [], target: "develop" }).compare, false);
});

test("package.json 의존성 줄만 바뀐 경우도 비교 대상", () => {
  const r = shouldCompareBuilds({ files: ["apps/web/package.json", "package-lock.json"], decision: { needed: true, full: false }, labels: [], target: "main" });
  assert.equal(r.compare, true);
});
