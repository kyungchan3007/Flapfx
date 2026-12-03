// 작업 0452 R1 · R2 · R3 · R7 — 코드 구조 규칙 · node --test .agents/scripts/structure-rules.test.mjs
// 약속: flatHook(경로) → 위반이면 참 · barrelOnly(경로, 글) → 위반이면 참 (경로는 저장소 기준 상대 경로)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { barrelOnly, flatHook } from "./structure-rules.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const require = createRequire(join(ROOT, "package.json"));

test("R2 hooks 바로 아래 use-* 는 막고 도메인 폴더는 통과", () => {
  for (const p of ["apps/web/src/hooks/use-a.ts", "apps/admin/src/features/x/hooks/use-a.tsx", "packages/ui/src/hooks/use-b.ts"]) assert.ok(flatHook(p), p);
  for (const p of ["apps/web/src/hooks/home/use-a.ts", "apps/web/src/features/x/use-a.ts", "apps/web/src/hooks/helper.ts", "apps/web/src/webhooks/use-a.ts"]) assert.ok(!flatHook(p), p);
});

test("R3 다시 내보내기만 하는 index 는 막음 (주석 · 여러 줄 포함)", () => {
  for (const text of ['export * from "./a";\n', "// 설명\nexport * from './a';\nexport * as b from './b';\n", 'export {\n  a,\n  b,\n} from "./a";\n', '/* x */\nexport type { A } from "./a";\nexport { default } from "./b";\n']) {
    assert.ok(barrelOnly("packages/ui/src/lib/index.ts", text), text);
    assert.ok(barrelOnly("apps/web/src/x/index.tsx", text), text);
  }
});

test("R3 코드가 있는 index · 다른 이름 · 앱 진입점은 통과", () => {
  const re = 'export * from "./a";\n';
  assert.ok(!barrelOnly("apps/web/src/x/index.ts", `${re}export const b = 1;\n`));
  assert.ok(!barrelOnly("apps/web/src/x/index.ts", 'import { a } from "./a";\nexport default { fetch: a };\n'));
  assert.ok(!barrelOnly("apps/web/src/x/barrel.ts", re));
  assert.ok(!barrelOnly("apps/api/src/index.ts", re));
  assert.ok(!barrelOnly("apps/web/worker/index.ts", re));
});

test("R2 · R3 저장소 전체 위반 0건 · checks.sh 가 이 검사를 돌림", () => {
  const files = execFileSync("git", ["ls-files", "-z", "apps", "packages"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter((f) => f && existsSync(join(ROOT, f)));
  assert.deepEqual(files.filter((f) => flatHook(f)), []);
  assert.deepEqual(files.filter((f) => /(^|\/)index\.tsx?$/.test(f) && barrelOnly(f, read(f))), []);
  assert.match(read(".agents/checks.sh"), /structure-rules|test:harness/);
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
