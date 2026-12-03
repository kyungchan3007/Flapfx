// 작업 0452 R1 · R2 · R3 · R7 — 코드 구조 규칙 · node --test .agents/scripts/structure-rules.test.mjs
// 약속: flatHook(경로) → 위반이면 참 (경로는 저장소 기준 상대 경로)
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { flatHook } from "./structure-rules.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const require = createRequire(join(ROOT, "package.json"));

test("R2 hooks 바로 아래 use-* 는 막고 도메인 폴더는 통과", () => {
  for (const p of ["apps/web/src/hooks/use-a.ts", "apps/admin/src/features/x/hooks/use-a.tsx", "packages/ui/src/hooks/use-b.ts"]) assert.ok(flatHook(p), p);
  for (const p of ["apps/web/src/hooks/home/use-a.ts", "apps/web/src/features/x/use-a.ts", "apps/web/src/hooks/helper.ts", "apps/web/src/webhooks/use-a.ts"]) assert.ok(!flatHook(p), p);
});

// R3 (12-03 12:28 바뀜) — barrel 은 허용 · 다시 내보내는 index 가 있으면 가장 가까운 package.json 에 sideEffects 가 있어야 함
// 함수 이름에 기대지 않고 두 CLI(저장소 전체 검사 · 커밋 전 검사)로 확인
const RE = 'export * from "./a";\n';
function run(files) {
  mkdirSync(join(ROOT, ".tmp"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".tmp", "barrel-"));
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir, env });
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    execFileSync("git", ["add", "-A", "-f"], { cwd: dir, env });
    return ["structure-rules.mjs", "precommit-scan.mjs"].map((script) => {
      const r = spawnSync("node", [join(ROOT, ".agents/scripts", script)], { cwd: dir, env, encoding: "utf8" });
      return { script, status: r.status, out: r.stdout + r.stderr };
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const pkg = (extra = {}) => JSON.stringify({ name: "p", ...extra });

test("R3 barrel 이 있는 패키지에 sideEffects 가 없으면 막힘", () => {
  for (const files of [
    { "packages/p/package.json": pkg(), "packages/p/src/x/index.ts": RE },
    { "apps/q/package.json": pkg(), "apps/q/src/index.tsx": "export { a } from './a';\n" },
    // 가장 가까운 package.json 이 기준
    { "package.json": pkg({ sideEffects: false }), "packages/p/package.json": pkg(), "packages/p/src/index.ts": RE },
  ]) {
    for (const r of run(files)) {
      assert.notEqual(r.status, 0, `${r.script} ${Object.keys(files)}`);
      assert.match(r.out, /sideEffects/, r.script);
    }
  }
});

test("R3 sideEffects 가 있으면 통과 (false · 목록) · barrel 이 없으면 없어도 통과", () => {
  for (const files of [
    { "packages/p/package.json": pkg({ sideEffects: false }), "packages/p/src/x/index.ts": RE },
    { "packages/p/package.json": pkg({ sideEffects: ["**/*.css"] }), "packages/p/src/index.ts": RE },
    { "packages/p/package.json": pkg(), "packages/p/src/index.ts": "export const a = 1;\n", "packages/p/src/barrel.ts": RE },
  ]) for (const r of run(files)) assert.equal(r.status, 0, `${r.script} ${r.out}`);
});

test("R2 · R3 저장소 전체 위반 0건 · checks.sh 가 이 검사를 돌림", () => {
  const r = spawnSync("node", [join(ROOT, ".agents/scripts/structure-rules.mjs")], { cwd: ROOT, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(read(".agents/checks.sh"), /structure-rules/);
});

// R1 — 각 설정이 파일에 실제로 적용하는 no-restricted-syntax 만 꺼내 돌림
async function messages(workspace, file, code) {
  const { ESLint, Linter } = require("eslint");
  const tseslint = require("typescript-eslint");
  const cwd = join(ROOT, workspace);
  const config = await new ESLint({ cwd }).calculateConfigForFile(join(cwd, file));
  const rule = config?.rules?.["no-restricted-syntax"];
  if (!rule || rule[0] === 0 || rule[0] === "off") return [];
  return new Linter().verify(code, [{ files: ["**/*.{ts,tsx}"], languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } }, rules: { "no-restricted-syntax": rule } }], { filename: file });
}
const HOOKS = ["useState", "useEffect", "useLayoutEffect", "useReducer", "useMemo", "useCallback", "useRef", "useSyncExternalStore", "useTransition", "useDeferredValue"];
const WORKSPACES = ["apps/web", "apps/admin", "packages/ui"];

test("R1 tsx 에서 React 기본 훅 · fetch 직접 호출은 오류 (한국어 안내)", async () => {
  for (const ws of WORKSPACES) {
    for (const call of [...HOOKS.flatMap((h) => [`${h}()`, `React.${h}()`]), 'fetch("/a")']) {
      const found = await messages(ws, "src/zz.tsx", `export function A() { ${call}; return <div />; }\n`);
      assert.equal(found.length, 1, `${ws} ${call}`);
      assert.equal(found[0].severity, 2, `${ws} ${call}`);
      assert.match(found[0].message, /tsx 에는 로직/, `${ws} ${call}`);
    }
  }
});

test("R1 커스텀 훅 · ts 파일 · 테스트 · stories 는 통과", async () => {
  const bad = 'export function A() { useState(); return <div />; }\n';
  for (const ws of WORKSPACES) {
    assert.deepEqual(await messages(ws, "src/zz.tsx", "export function A() { useStateful(); useHomeSearch(); api.fetch(); prefetch(); return <div />; }\n"), [], ws);
    assert.deepEqual(await messages(ws, "src/use-zz.ts", "export function useA() { useState(); fetch('/a'); }\n"), [], ws);
    for (const f of ["src/zz.test.tsx", "src/zz.stories.tsx"]) assert.deepEqual(await messages(ws, f, bad), [], `${ws} ${f}`);
  }
});

test("R7 코딩 규칙 절 · 팀 문서 한 줄", () => {
  assert.match(read("docs/architecture.md"), /^## .*코딩 규칙/m);
  for (const f of [".agents/orchestration/team.md", "rigs/hav/rig.template.yaml"]) assert.match(read(f), /코딩 규칙/, f);
});
