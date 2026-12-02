// 게이트 e2e 판정 테스트 (작업 0425) — node --test .agents/scripts/lockfile-impact.test.mjs
//   운영 결과물을 바꿀 수 있는가로 e2e 여부를 정한다. 애매하면 필요.
import assert from "node:assert/strict";
import { test } from "node:test";
import { e2eNeeded } from "./e2e-needed.mjs";
import { selectE2e } from "./e2e-select.mjs";
import { e2eDecision } from "./lockfile-impact.mjs";

const roles = {
  productionWorkspaces: ["apps/web", "apps/api", "apps/admin", "packages/ui", "packages/shared", "packages/edge"],
  buildTools: ["next", "wrangler", "esbuild", "tailwindcss", "postcss", "turbo", "drizzle-kit"],
  checkTools: ["eslint", "typescript-eslint", "typescript", "vitest", "@playwright/test", "@changesets/cli"],
};

// 작은 가짜 lockfile (lockfileVersion 3) — #528 의 cross-spawn 두 갈래 모양
//   검사 도구: packages/config → typescript-eslint → minimatch · eslint → cross-spawn
//   운영 라이브러리: packages/ui(dependencies) → @react-three/drei → cross-env → cross-spawn
function lock(versions = {}) {
  const v = (name, fallback) => versions[name] ?? fallback;
  const pkg = (name, fallback, extra = {}) => ({ [`node_modules/${name}`]: { version: v(name, fallback), ...extra } });
  return {
    lockfileVersion: 3,
    packages: {
      "": { name: "root", workspaces: ["apps/*", "packages/*"] },
      "apps/web": { name: "@hav/web", dependencies: { react: "^19", next: "^16" }, devDependencies: { "mystery-tool": "^1" } },
      "packages/ui": { name: "@hav/ui", dependencies: { "@react-three/drei": "^10" } },
      "packages/config": { name: "@hav/config", devDependencies: { eslint: "^9", "typescript-eslint": "^8" } },
      ...pkg("react", "19.0.0"),
      ...pkg("next", "16.0.0", { dependencies: { "styled-jsx": "5.1.0" } }),
      ...pkg("styled-jsx", "5.1.0"),
      ...pkg("mystery-tool", "1.0.0"),
      ...pkg("@react-three/drei", "10.0.0", { dependencies: { "cross-env": "^7" } }),
      ...pkg("cross-env", "7.0.3", { dependencies: { "cross-spawn": "^7" } }),
      ...pkg("eslint", "9.0.0", { dependencies: { "cross-spawn": "^7" } }),
      ...pkg("typescript-eslint", "8.0.0", { dependencies: { minimatch: "^10" } }),
      ...pkg("cross-spawn", "7.0.3"),
      ...pkg("minimatch", "10.0.1"),
      ...pkg("orphan", "1.0.0"), // 아무도 끌어오지 않음 (거슬러 오르기 실패)
    },
  };
}
const decide = (o) => e2eDecision({ files: ["package-lock.json"], baseLock: lock(), headLock: lock(), roles, labels: [], ...o });

test("워크플로 · .agents · scripts 줄만 바뀌면 불필요", () => {
  const pj = { "package.json": { base: { scripts: { a: "x" }, devDependencies: { eslint: "^9" } }, head: { scripts: { a: "x", b: "y" }, devDependencies: { eslint: "^9" } } } };
  const r = e2eDecision({
    files: [".github/workflows/security-audit.yml", ".agents/scripts/security-report.mjs", "package.json"],
    packageJsons: pj, roles, labels: [],
  });
  assert.equal(r.needed, false);
  assert.equal(r.full, false);
  assert.ok(r.reason.length > 0);
});

test("package.json 의존성 줄이 바뀌면 그 패키지를 분류: 검사 도구는 불필요 · 운영 라이브러리는 필요", () => {
  const change = (name) => ({ "package.json": { base: { dependencies: {} }, head: { dependencies: { [name]: "^1" } } } });
  const check = e2eDecision({ files: ["package.json"], packageJsons: change("vitest"), roles, labels: [] });
  assert.equal(check.needed, false);
  const prod = e2eDecision({ files: ["apps/web/package.json"], packageJsons: { "apps/web/package.json": { base: { dependencies: {} }, head: { dependencies: { zod: "^4" } } } }, roles, labels: [] });
  assert.equal(prod.needed, true); // 목록에 없는 운영 의존성은 필요
});

test("검사 도구 아래 패키지만 바뀐 lockfile 은 불필요 (minimatch ← typescript-eslint ← packages/config)", () => {
  const r = decide({ headLock: lock({ minimatch: "11.0.10" }) });
  assert.equal(r.needed, false);
  assert.match(r.reason, /minimatch/);
});

test("운영 라이브러리 아래 패키지(react)가 바뀌면 필요", () => {
  const r = decide({ headLock: lock({ react: "19.1.0" }) });
  assert.equal(r.needed, true);
  assert.match(r.reason, /react/);
});

test("빌드 도구(next) 또는 그 아래(styled-jsx)가 바뀌면 필요", () => {
  assert.equal(decide({ headLock: lock({ next: "16.0.1" }) }).needed, true);
  const under = decide({ headLock: lock({ "styled-jsx": "5.1.1" }) });
  assert.equal(under.needed, true);
  assert.match(under.reason, /styled-jsx|next/);
});

test("두 갈래(#528 cross-spawn): 검사 도구 + 운영 라이브러리 아래면 필요 · 이유에 drei", () => {
  const r = decide({ headLock: lock({ "cross-spawn": "7.1.2" }) });
  assert.equal(r.needed, true);
  assert.match(r.reason, /cross-spawn/);
  assert.match(r.reason, /@react-three\/drei/);
});

test("#528 전체 모양: minimatch + cross-spawn 같이 바뀌어도 필요", () => {
  const r = decide({ headLock: lock({ "cross-spawn": "7.1.2", minimatch: "11.0.10" }) });
  assert.equal(r.needed, true);
});

test("패키지가 새로 생기거나 없어져도 끌어온 쪽으로 판정 (없어진 것은 기준점 lockfile 로 거슬러 오름)", () => {
  const added = lock();
  added.packages["node_modules/brand-new"] = { version: "1.0.0" };
  added.packages["node_modules/typescript-eslint"].dependencies["brand-new"] = "^1";
  assert.equal(decide({ headLock: added }).needed, false); // 검사 도구만 끌어옴
  const removed = lock();
  delete removed.packages["node_modules/minimatch"];
  assert.equal(decide({ headLock: removed }).needed, false);
});

test("거슬러 오르기 실패(아무도 안 끌어옴) · 목록 밖 도구는 필요", () => {
  const orphan = decide({ headLock: lock({ orphan: "2.0.0" }) });
  assert.equal(orphan.needed, true);
  const unknown = decide({ headLock: lock({ "mystery-tool": "1.1.0" }) });
  assert.equal(unknown.needed, true); // apps/web devDependencies 인데 검사 · 빌드 목록 밖
});

test("lockfile 을 읽을 수 없으면 필요 (애매하면 돌림)", () => {
  const r = decide({ baseLock: null });
  assert.equal(r.needed, true);
  assert.ok(r.reason.length > 0);
});

test("앱 · 패키지 소스가 바뀌면 필요", () => {
  const r = e2eDecision({ files: ["apps/web/src/app/page.tsx", ".agents/checks.sh"], roles, labels: [] });
  assert.equal(r.needed, true);
});

test("full-e2e 라벨이면 불필요한 변경이어도 전체", () => {
  const r = e2eDecision({ files: [".github/workflows/security-audit.yml"], roles, labels: ["full-e2e"] });
  assert.equal(r.needed, true);
  assert.equal(r.full, true);
  assert.match(r.reason, /full-e2e/);
});

test("판정 이유는 건너뜀 · 전체 모두 한 줄", () => {
  const skip = e2eDecision({ files: [".agents/checks.sh"], roles, labels: [] });
  const run = decide({ headLock: lock({ react: "19.1.0" }) });
  for (const r of [skip, run]) assert.ok(!r.reason.includes("\n"));
});

// ───────── 작업 0428: e2e 불필요 목록에 .claude/ · .tmp 로 시작하는 경로 (경로 맨 앞만) ─────────
//   판정은 두 곳에서 같아야 한다: e2eNeeded(e2e-needed.mjs) · e2eDecision(lockfile-impact.mjs) · 게이트의 selectE2e
const both = (files) => ({ needed: e2eNeeded(files), decision: e2eDecision({ files, roles, labels: [] }).needed });

test("0428: .claude/ 아래 파일만 바뀌면 불필요 (훅 · 에이전트 설정)", () => {
  const files = [".claude/settings.json", ".claude/hooks/x.mjs"];
  assert.deepEqual(both(files), { needed: false, decision: false });
  assert.equal(e2eDecision({ files, roles, labels: [] }).full, false);
});

test("0428: .tmp 로 시작하는 경로(.tmp-r2.json · .tmp/a.txt)만 바뀌면 불필요", () => {
  assert.deepEqual(both([".tmp-r2.json", ".tmp/a.txt"]), { needed: false, decision: false });
  assert.deepEqual(both([".tmp-r2.json"]), { needed: false, decision: false });
  assert.deepEqual(both([".tmp/wt-0428/x.json"]), { needed: false, decision: false });
});

test("0428: 경로 맨 앞만 — apps/web/.claude/x.ts · 하위 .tmp 는 필요", () => {
  assert.deepEqual(both(["apps/web/.claude/x.ts"]), { needed: true, decision: true });
  assert.deepEqual(both(["apps/web/.tmp/a.json"]), { needed: true, decision: true });
  assert.deepEqual(both(["packages/ui/src/.tmp-x.ts"]), { needed: true, decision: true });
});

test("0428: .claude/ 는 폴더 경계까지 — .claudex/ 처럼 이름만 비슷하면 필요", () => {
  assert.deepEqual(both([".claudex/settings.json"]), { needed: true, decision: true });
  assert.deepEqual(both([".claude.json.ts"]), { needed: true, decision: true });
});

test("0428: .claude/ 파일과 앱 소스가 같이 바뀌면 필요", () => {
  assert.deepEqual(both([".claude/settings.json", "apps/web/src/a.tsx"]), { needed: true, decision: true });
  assert.deepEqual(both([".tmp-r2.json", "apps/web/src/a.tsx"]), { needed: true, decision: true });
});

test("0428: 두 목록 판정 일치 — 같은 경로 묶음이면 e2eNeeded 와 e2eDecision 이 같은 답", () => {
  // .github/ 는 일부러 제외: e2eNeeded 는 판정을 못 할 때의 보수적 대비라 .github/ 를 조용하게 보지 않음(작업 0425)
  const samples = [
    [".claude/settings.json"], [".claude/hooks/x.mjs", ".claude/agents/a.md"], [".tmp-r2.json"], [".tmp/a.txt"], [".tmp/x/y/z.json", ".tmp-r3.json"],
    [".agents/checks.sh"], ["docs/a.md"], ["README.md"], ["rigs/hav/rig.yaml"], ["apps/api/data/x.json"],
    ["apps/web/.claude/x.ts"], ["apps/web/src/a.tsx"], [".claude/settings.json", "apps/web/src/a.tsx"], [".agentsx/x.ts"], [".claudex/a.json"], [],
  ];
  for (const files of samples) {
    const r = both(files);
    assert.equal(r.needed, r.decision, `두 판정이 다름: ${JSON.stringify(files)} → e2eNeeded ${r.needed} · e2eDecision ${r.decision}`);
  }
});

test("0428: 게이트 e2e 고르기(selectE2e)도 .claude/ · .tmp 만이면 e2e 없음 · main 대상도 전체 아님", () => {
  for (const target of ["main", "develop"]) {
    for (const files of [[".claude/settings.json", ".claude/hooks/x.mjs"], [".tmp-r2.json", ".tmp/a.txt"]]) {
      assert.deepEqual(selectE2e(files, { target, map: { smoke: [] } }), { mode: "none", specs: [], projects: [] }, `${target} ${files}`);
    }
  }
  // 섞이면 main 은 전체
  assert.equal(selectE2e([".claude/settings.json", "apps/web/src/a.tsx"], { target: "main", map: { smoke: [] } }).mode, "full");
});

// 작업 0430: 운영 사이트 대상 점검 폴더(apps/*/e2e-responsive/)만 바뀌면 e2e 불필요
test("0430: apps/web/e2e-responsive/ 만 바뀌면 불필요 (두 목록 모두)", () => {
  assert.deepEqual(both(["apps/web/e2e-responsive/responsive.spec.ts"]), { needed: false, decision: false });
  assert.deepEqual(both(["apps/admin/e2e-responsive/a.spec.ts", "apps/web/e2e-responsive/responsive.spec.ts"]), { needed: false, decision: false });
  assert.equal(e2eDecision({ files: ["apps/web/e2e-responsive/responsive.spec.ts"], roles, labels: [] }).full, false);
});

test("0430: apps/web/e2e/ 는 지금처럼 필요", () => {
  assert.deepEqual(both(["apps/web/e2e/home.spec.ts"]), { needed: true, decision: true });
});

test("0430: src 와 섞이면 필요", () => {
  assert.deepEqual(both(["apps/web/e2e-responsive/responsive.spec.ts", "apps/web/src/a.tsx"]), { needed: true, decision: true });
  assert.deepEqual(both(["apps/web/e2e-responsive/responsive.spec.ts", "apps/web/e2e/home.spec.ts"]), { needed: true, decision: true });
});

test("0430: 폴더 경계까지 — e2e-responsivex/ · 하위 폴더 이름만 비슷한 경로 · apps 바로 아래 아닌 경로는 필요", () => {
  assert.deepEqual(both(["apps/web/e2e-responsivex/a.spec.ts"]), { needed: true, decision: true });
  assert.deepEqual(both(["apps/web/src/e2e-responsive/a.ts"]), { needed: true, decision: true });
  assert.deepEqual(both(["packages/ui/e2e-responsive/a.ts"]), { needed: true, decision: true });
});

test("0430: 게이트 e2e 고르기도 e2e-responsive 만이면 e2e 없음 · main 대상도 전체 아님", () => {
  for (const target of ["main", "develop"]) {
    assert.deepEqual(selectE2e(["apps/web/e2e-responsive/responsive.spec.ts"], { target, map: { smoke: [] } }), { mode: "none", specs: [], projects: [] }, target);
  }
});

// 작업 0431: 운영 사이트 대상 점검 설정 파일(apps/*/playwright.responsive.config.ts)만 바뀌면 e2e 불필요
test("0431: apps/web/playwright.responsive.config.ts 만 바뀌면 불필요 (두 목록 모두)", () => {
  const file = "apps/web/playwright.responsive.config.ts";
  assert.deepEqual(both([file]), { needed: false, decision: false });
  assert.equal(e2eDecision({ files: [file], roles, labels: [] }).full, false);
  assert.deepEqual(both(["apps/admin/playwright.responsive.config.ts", file]), { needed: false, decision: false });
});

test("0431: 설정 파일과 점검 폴더만 같이 바뀌어도 불필요 (0429 · 0430 main 반영 묶음)", () => {
  assert.deepEqual(both(["apps/web/playwright.responsive.config.ts", "apps/web/e2e-responsive/responsive.spec.ts", ".agents/scripts/responsive-report.mjs", "docs/a.md"]), { needed: false, decision: false });
});

test("0431: apps/web/playwright.config.ts 는 지금처럼 필요", () => {
  assert.deepEqual(both(["apps/web/playwright.config.ts"]), { needed: true, decision: true });
  assert.deepEqual(both(["apps/web/playwright.responsive.config.ts", "apps/web/playwright.config.ts"]), { needed: true, decision: true });
});

test("0431: src 와 섞이면 필요", () => {
  assert.deepEqual(both(["apps/web/playwright.responsive.config.ts", "apps/web/src/a.tsx"]), { needed: true, decision: true });
});

test("0431: 경계 — 다른 깊이 · 이름이 비슷한 파일 · apps 밖은 필요", () => {
  for (const file of [
    "apps/web/src/playwright.responsive.config.ts",
    "apps/web/playwright.responsive.config.tsx",
    "apps/web/playwright.responsive.config.ts.bak",
    "apps/web/xplaywright.responsive.config.ts",
    "apps/web/playwright.responsive2.config.ts",
    "apps/web/playwright-responsive.config.ts",
    "playwright.responsive.config.ts",
    "packages/ui/playwright.responsive.config.ts",
    "apps/playwright.responsive.config.ts",
  ]) {
    assert.deepEqual(both([file]), { needed: true, decision: true }, file);
  }
});

test("0431: 게이트 e2e 고르기도 설정 파일만이면 e2e 없음 · main 대상도 전체 아님", () => {
  for (const target of ["main", "develop"]) {
    assert.deepEqual(selectE2e(["apps/web/playwright.responsive.config.ts"], { target, map: { smoke: [] } }), { mode: "none", specs: [], projects: [] }, target);
  }
  assert.equal(selectE2e(["apps/web/playwright.config.ts"], { target: "main", map: { smoke: [] } }).mode, "full");
});
