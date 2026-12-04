// 작업 0476 (#611) — 훅 · 워크플로가 부르는 API 주소도 /v1 · 옛 주소 호출이 남지 않음
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { ROOT } from "./lib.mjs";

const CALLERS = {
  ".agents/scripts/activity.mjs": ["/v1/activity"],
  ".github/workflows/deploy-api.yml": ["/v1/health"],
  ".github/workflows/ensure-fx.yml": ["/v1/fx/ensure-today"],
  ".github/workflows/sync-tasks.yml": ["/v1/tasks"],
};

for (const [file, expected] of Object.entries(CALLERS)) {
  test(`${file} 의 API 주소는 /v1`, () => {
    const text = readFileSync(join(ROOT, file), "utf8");
    const paths = [...text.matchAll(/tripfx-api\.developfff\.workers\.dev(\/[A-Za-z0-9/_:.-]*)/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(paths)], expected);
  });
}
