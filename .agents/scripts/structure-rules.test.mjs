// 작업 0452 R1 · R2 · R3 · R7 — 코드 구조 규칙 · node --test .agents/scripts/structure-rules.test.mjs
// 약속: flatHook(경로) → 위반이면 참 (경로는 저장소 기준 상대 경로)
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { flatHook } from "./structure-rules.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
// main 에는 팀 문서(.agents/orchestration) · .claude 가 없음 → 그 파일을 읽는 검사는 건너뜀 (main 반영 2026-12-04 · 0427 · 스토리북 PR 4 와 같은 방식)
const missing = (p) => (existsSync(join(ROOT, p)) ? false : `${p} 없음 (main)`);
const require = createRequire(join(ROOT, "package.json"));

test("R2 hooks 바로 아래 use-* 는 막고 도메인 폴더는 통과", () => {
  for (const p of ["apps/web/src/hooks/use-a.ts", "apps/admin/src/features/x/hooks/use-a.tsx", "packages/ui/src/hooks/use-b.ts"]) assert.ok(flatHook(p), p);
  for (const p of ["apps/web/src/hooks/home/use-a.ts", "apps/web/src/features/x/use-a.ts", "apps/web/src/hooks/helper.ts", "apps/web/src/webhooks/use-a.ts"]) assert.ok(!flatHook(p), p);
});

// R3 (12-03 12:32 확정 · #570) — 앱 안 barrel 막음 · 패키지 루트 export * 막음 · 묶음 index 는 조건 4가지 · 부수 효과 모듈은 경고만
// 함수 이름에 기대지 않고 두 CLI(저장소 전체 검사 · 커밋 전 검사)로 확인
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
const NAMED = 'export { a } from "./a";\n';
const bundle = (index, extra = { sideEffects: false }, more = {}) => ({ "packages/p/package.json": pkg(extra), "packages/p/src/x/index.ts": index, "packages/p/src/x/a.ts": "export const a = 1;\n", ...more });
const blocks = (name, files) => {
  for (const r of run(files)) {
    assert.notEqual(r.status, 0, `${name} ${r.script} 가 통과시킴`);
    assert.match(r.out, /index/, `${name} ${r.script}`);
  }
};
const passes = (name, files) => {
  for (const r of run(files)) assert.equal(r.status, 0, `${name} ${r.script} ${r.out}`);
};

test("R3 ① 앱 안 barrel 은 막고 앱 진입점은 통과", () => {
  for (const f of ["apps/web/src/features/x/index.ts", "apps/admin/src/x/index.tsx"]) {
    blocks(f, { "apps/web/package.json": pkg({ sideEffects: false }), "apps/admin/package.json": pkg({ sideEffects: false }), [f]: NAMED });
  }
  for (const f of ["apps/web/worker/index.ts", "apps/admin/worker/index.ts", "apps/api/src/index.ts"]) passes(f, { [f]: NAMED });
  passes("직접 코드만 있는 index", { "apps/web/src/x/index.ts": "export const a = 1;\n" });
});

test("R3 ② 패키지 루트 index 의 export * 는 막음", () => {
  for (const f of ["packages/p/src/index.ts", "packages/p/index.ts"]) {
    for (const line of ['export * from "./a";\n', 'export * as b from "./a";\n']) blocks(`${f} ${line}`, { "packages/p/package.json": pkg({ sideEffects: false }), [f]: line });
  }
});

test("R3 ③ 묶음 index: 조건을 다 지키면 통과", () => {
  passes("false", bundle(NAMED));
  passes("목록 · 여러 줄 · type", bundle('// 설명\nexport {\n  a,\n} from "./a";\nexport type { A } from "./a";\n', { sideEffects: ["**/*.css"] }));
});

test("R3 ③ 묶음 index: 조건 네 가지를 하나씩 어기면 막힘", () => {
  blocks("export *", bundle('export * from "./a";\n'));
  blocks("직접 코드", bundle(`${NAMED}export const b = 1;\n`));
  blocks("sideEffects 없음", bundle(NAMED, {}));
  blocks("가장 가까운 package.json 기준", bundle(NAMED, {}, { "package.json": pkg({ sideEffects: false }) }));
  const nested = { "packages/p/src/x/y/index.ts": NAMED, "packages/p/src/x/y/a.ts": "export const a = 1;\n" };
  for (const from of ["./y", "./y/index"]) blocks(`index 가 index (${from})`, bundle(`export { a } from "${from}";\n`, { sideEffects: false }, nested));
});

test("R3 ④ 부수 효과 모듈을 다시 내보내면 경고만 (막지 않음)", () => {
  const files = bundle('export { reg } from "./reg";\n', { sideEffects: ["./src/x/reg.ts"] }, { "packages/p/src/x/reg.ts": "export const reg = 1;\n" });
  for (const r of run(files)) {
    assert.equal(r.status, 0, `${r.script} ${r.out}`);
    assert.match(r.out, /경고/, r.script);
    assert.match(r.out, /reg/, r.script);
  }
});

test("R3 ⑤ packages/ui · shared 에 sideEffects 지정 · ui 의 CSS 는 부수 효과로 남김", () => {
  for (const p of ["ui", "shared"]) assert.notEqual(JSON.parse(read(`packages/${p}/package.json`)).sideEffects, undefined, p);
  const ui = JSON.parse(read("packages/ui/package.json")).sideEffects;
  assert.ok(Array.isArray(ui) && ui.some((x) => x.includes(".css")), "ui sideEffects 에 css 가 없음");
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
// 어드민 브랜치에는 apps/web 이 없음 — 있는 작업 공간만 확인 · 하나도 없을 때만 건너뜀 (작업 0485)
const WORKSPACES = ["apps/web", "apps/admin", "packages/ui"].filter((w) => existsSync(join(ROOT, w)));
const NO_WORKSPACE = WORKSPACES.length ? false : "R1 을 확인할 작업 공간 없음";

test("R1 tsx 에서 React 기본 훅 · fetch 직접 호출은 오류 (한국어 안내)", { skip: NO_WORKSPACE }, async () => {
  for (const ws of WORKSPACES) {
    for (const call of [...HOOKS.flatMap((h) => [`${h}()`, `React.${h}()`]), 'fetch("/a")']) {
      const found = await messages(ws, "src/zz.tsx", `export function A() { ${call}; return <div />; }\n`);
      assert.equal(found.length, 1, `${ws} ${call}`);
      assert.equal(found[0].severity, 2, `${ws} ${call}`);
      assert.match(found[0].message, /tsx 에는 로직/, `${ws} ${call}`);
    }
  }
});

test("R1 커스텀 훅 · ts 파일 · 테스트 · stories 는 통과", { skip: NO_WORKSPACE }, async () => {
  const bad = 'export function A() { useState(); return <div />; }\n';
  for (const ws of WORKSPACES) {
    assert.deepEqual(await messages(ws, "src/zz.tsx", "export function A() { useStateful(); useHomeSearch(); api.fetch(); prefetch(); return <div />; }\n"), [], ws);
    assert.deepEqual(await messages(ws, "src/use-zz.ts", "export function useA() { useState(); fetch('/a'); }\n"), [], ws);
    for (const f of ["src/zz.test.tsx", "src/zz.stories.tsx"]) assert.deepEqual(await messages(ws, f, bad), [], `${ws} ${f}`);
  }
});

test("R7 코딩 규칙 절 · 팀 문서 한 줄", { skip: missing(".agents/orchestration/team.md") }, () => {
  assert.match(read("docs/architecture.md"), /^## .*코딩 규칙/m);
  // rigs/ 는 git 에 없음 (작업 0503) — 로컬에 있을 때만 확인
  for (const f of [".agents/orchestration/team.md", "rigs/hav/rig.template.yaml"].filter((f) => f.startsWith(".agents/") || existsSync(join(ROOT, f)))) assert.match(read(f), /코딩 규칙/, f);
});
