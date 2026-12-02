// 게이트 e2e 판정 테스트 (작업 0425) — node --test .agents/scripts/lockfile-impact.test.mjs
//   운영 결과물을 바꿀 수 있는가로 e2e 여부를 정한다. 애매하면 필요.
import assert from "node:assert/strict";
import { test } from "node:test";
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
