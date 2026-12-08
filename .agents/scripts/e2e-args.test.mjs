// 작업 0500 — e2e 조각 나누기 옵션이 playwright 에 닿는지 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 버그: 워크플로가 `npm run -s test:e2e -- -- --shard=N/4 --reporter=blob` 로 `--` 를 두 번 써서
//   scripts/e2e.mjs 가 남은 `--` 를 playwright 에 넘겼고, `--` 뒤의 --shard · --reporter 가 무시되어 조각마다 전체를 돌았음
// 요구: ① 워크플로의 test:e2e 줄에 `-- --` 없음 ② scripts/e2e.mjs 는 맨 앞 `--` 를 버려 --shard · --reporter 가 그대로 닿음
import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const ROOT = new URL("../..", import.meta.url).pathname;

for (const wf of ["develop-e2e.yml", "checks.yml"]) {
  test(`워크플로 ${wf}: test:e2e 줄에 '-- --' 가 없음 · --shard · --reporter 가 있음`, () => {
    const lines = readFileSync(join(ROOT, ".github/workflows", wf), "utf8").split("\n").filter((l) => /test:e2e/.test(l) && /--shard/.test(l));
    assert.ok(lines.length >= 1, `${wf} 에 --shard 가 든 test:e2e 줄이 있어야 함`);
    for (const l of lines) {
      assert.doesNotMatch(l, /--\s+--(\s|$)/, `'-- --' 가 남아 있음: ${l.trim()}`);
      assert.match(l, /--reporter=blob/);
    }
  });
}

/** 가짜 npx 가 받은 인자를 한 줄씩 기록 — e2e.mjs 가 playwright 를 부를 때 넘기는 인자를 봄 */
function runE2e(args, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), "e2e-args-"));
  const bin = join(dir, "bin");
  mkdirSync(bin);
  const log = join(dir, "npx.log");
  writeFileSync(join(bin, "npx"), `#!/bin/sh\nfor a in "$@"; do echo "$a" >> "${log}"; done\nexit 0\n`);
  chmodSync(join(bin, "npx"), 0o755);
  const r = spawnSync("node", [join(ROOT, "scripts/e2e.mjs"), ...args], { env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, E2E_APPS: "web", ...env }, encoding: "utf8" });
  let got = [];
  try {
    got = readFileSync(log, "utf8").split("\n").filter(Boolean);
  } catch {
    /* 안 불렸음 */
  }
  return { status: r.status, got };
}

test("e2e.mjs: 맨 앞 '--' 를 버림 — --shard · --reporter 가 playwright 인자로 그대로 닿음", () => {
  const { status, got } = runE2e(["--", "--shard=2/4", "--reporter=blob"]);
  assert.equal(status, 0);
  assert.deepEqual(got, ["playwright", "test", "--shard=2/4", "--reporter=blob"]);
});

test("e2e.mjs: '--' 가 없어도 같음 (지금 쓰는 모양이 깨지지 않음)", () => {
  const { got } = runE2e(["--shard=2/4", "--reporter=blob"]);
  assert.deepEqual(got, ["playwright", "test", "--shard=2/4", "--reporter=blob"]);
});

test("e2e.mjs: spec 이름과 함께 — spec 은 앱 안에서만 · 맨 앞 '--' 는 버림", () => {
  const { got } = runE2e(["--", "home.spec.ts", "--repeat-each=2"]);
  assert.deepEqual(got, ["playwright", "test", "home.spec.ts", "--repeat-each=2"]);
});

test("e2e.mjs: '--' 뒤에 온 것은 playwright 에 그대로 (맨 앞 하나만 버림 · 가운데 '--' 는 보존)", () => {
  const { got } = runE2e(["--", "--grep=a", "--", "extra"]);
  assert.deepEqual(got, ["playwright", "test", "--grep=a", "--", "extra"]);
});

// 작업 0512 — spec 이 하나도 없는 앱은 playwright 를 부르지 않음 (부르면 "No tests found" 로 실패)
// 지금 어드민 e2e 폴더에 spec 이 없는 상태 기준 — 어드민 spec 을 다시 만들면 이 검사도 함께 고침
test("e2e.mjs: spec 이 없는 앱(어드민)은 인자 없이 돌려도 playwright 를 부르지 않고 종료 코드 0", () => {
  const { status, got } = runE2e([], { E2E_APPS: "admin" });
  assert.deepEqual(got, []);
  assert.equal(status, 0);
});
