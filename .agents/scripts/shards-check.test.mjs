// e2e 조각(샤딩) 합치기 판정 단위 테스트 (작업 0499 8단계 · 테스트 먼저 — shards-check.mjs 구현 전에는 FAIL 이 정상)
//
// [계약] shards-check.mjs (builder 가 만듦 · 이름 · 반환 모양을 바꾸려면 이 테스트 머리부터 고친다)
//   조각 보고서는 조각마다 blob-report-<번호>/ 폴더(1 부터 total 까지)로 내려받아 둠 · 폴더 안에 파일이 하나 이상 있어야 도착한 것
//   export function checkShards(dir, total) → { ok, present: number[], missing: number[], empty: number[], lines }
//     missing : 폴더가 없는 조각 · empty : 폴더는 있는데 파일이 없는 조각 · 둘 중 하나라도 있으면 ok false
//     total 이 1 보다 작거나 정수가 아니면 throw
//     lines : 한국어 설명 줄 (빠진 조각 번호 포함)
//   export function checkMerged(report, { min = 1 } = {}) → { ok, tests, lines }
//     합친 JSON 보고서의 테스트 수(spec 안 tests 합)가 min 보다 적으면 ok false (합쳤는데 비어 있어도 통과로 치지 않음) · 객체가 아니면 ok false
//   CLI: node .agents/scripts/shards-check.mjs <폴더> <조각 수> [합친 보고서.json] → 판정 줄 출력 · 하나라도 ok 아니면 종료 코드 1 · 합친 보고서를 못 읽어도 1
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as mod from "./shards-check.mjs";

const ROOT = new URL("../..", import.meta.url).pathname;
function dirWith(shards) {
  const d = mkdtempSync(join(tmpdir(), "hav-shards-"));
  for (const [n, files] of Object.entries(shards)) {
    mkdirSync(join(d, `blob-report-${n}`), { recursive: true });
    for (const f of files) writeFileSync(join(d, `blob-report-${n}`, f), "x");
  }
  return { d, done: () => rmSync(d, { recursive: true, force: true }) };
}
const spec = (n) => ({ title: `t${n}`, file: "e2e/a.spec.ts", tests: [{ projectName: "넓은 화면", status: "expected", results: [] }] });
const rep = (n) => ({ suites: [{ file: "x", specs: Array.from({ length: n }, (_, i) => spec(i)) }] });

test("checkShards: 네 조각이 모두 도착하면 ok", () => {
  const t = dirWith({ 1: ["a.zip"], 2: ["a.zip"], 3: ["a.zip"], 4: ["a.zip"] });
  try {
    const r = mod.checkShards(t.d, 4);
    assert.equal(r.ok, true, r.lines.join("\n"));
    assert.deepEqual(r.present, [1, 2, 3, 4]);
    assert.deepEqual([r.missing, r.empty], [[], []]);
  } finally {
    t.done();
  }
});

test("checkShards: 빠진 조각 · 비어 있는 조각은 실패 · 번호를 알려 줌", () => {
  const t = dirWith({ 1: ["a.zip"], 3: [], 4: ["a.zip"] });
  try {
    const r = mod.checkShards(t.d, 4);
    assert.equal(r.ok, false);
    assert.deepEqual(r.missing, [2]);
    assert.deepEqual(r.empty, [3]);
    assert.deepEqual(r.present, [1, 4]);
    assert.match(r.lines.join("\n"), /2/);
    assert.match(r.lines.join("\n"), /3/);
  } finally {
    t.done();
  }
});

test("checkShards: 폴더 자체가 없으면 전부 빠짐 · 조각 수가 이상하면 throw", () => {
  const r = mod.checkShards(join(tmpdir(), "hav-no-such-dir-0499"), 4);
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, [1, 2, 3, 4]);
  for (const bad of [0, -1, 1.5, NaN]) assert.throws(() => mod.checkShards(tmpdir(), bad), undefined, String(bad));
});

test("checkShards: 조각이 하나여도 같은 규칙", () => {
  const t = dirWith({ 1: ["a.zip"] });
  try {
    assert.equal(mod.checkShards(t.d, 1).ok, true);
    assert.equal(mod.checkShards(t.d, 2).ok, false);
  } finally {
    t.done();
  }
});

test("checkMerged: 테스트 수가 min 이상이면 ok · 비어 있으면 실패 · 객체가 아니면 실패", () => {
  assert.deepEqual([mod.checkMerged(rep(3)).ok, mod.checkMerged(rep(3)).tests], [true, 3]);
  assert.equal(mod.checkMerged(rep(0)).ok, false);
  assert.equal(mod.checkMerged({ suites: [] }).ok, false);
  assert.equal(mod.checkMerged(rep(2), { min: 3 }).ok, false);
  assert.equal(mod.checkMerged(rep(3), { min: 3 }).ok, true);
  for (const bad of [null, "깨짐", 5]) assert.equal(mod.checkMerged(bad).ok, false);
});

test("CLI: 모두 ok 면 0 · 조각이 빠지면 1 · 합친 보고서가 비면 1 · 없으면 1", () => {
  const t = dirWith({ 1: ["a"], 2: ["a"] });
  try {
    writeFileSync(join(t.d, "merged.json"), JSON.stringify(rep(2)));
    writeFileSync(join(t.d, "empty.json"), JSON.stringify(rep(0)));
    const run = (...a) => spawnSync(process.execPath, [join(ROOT, ".agents", "scripts", "shards-check.mjs"), ...a], { cwd: ROOT, encoding: "utf8" });
    assert.equal(run(t.d, "2", join(t.d, "merged.json")).status, 0);
    const missing = run(t.d, "4", join(t.d, "merged.json"));
    assert.equal(missing.status, 1);
    assert.match(`${missing.stdout}${missing.stderr}`, /3/);
    assert.equal(run(t.d, "2", join(t.d, "empty.json")).status, 1);
    assert.equal(run(t.d, "2", join(t.d, "none.json")).status, 1);
    assert.equal(run(t.d, "2").status, 0, "합친 보고서 인자는 선택");
  } finally {
    t.done();
  }
});
