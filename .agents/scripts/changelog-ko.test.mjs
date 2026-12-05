// 작업 0475 (#612) — 공통 UI 변경 기록 제목도 한국어로
//   스크립트를 저장소 안 임시 폴더에 복사해 돌림 — 진짜 CHANGELOG 는 건드리지 않음
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const EN = "## 1.1.0\n\n### Major Changes\n\n- a\n\n### Minor Changes\n\n- b\n\n### Patch Changes\n\n- c\n";
const KO = "## 1.1.0\n\n### 크게 바뀜\n\n- a\n\n### 기능\n\n- b\n\n### 수정\n\n- c\n";
const LOGS = ["apps/web/CHANGELOG.md", "packages/ui/CHANGELOG.md"];

test("운영 · 공통 UI 변경 기록 제목을 모두 한국어로", () => {
  mkdirSync(join(ROOT, ".tmp"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".tmp", "changelog-ko-"));
  try {
    for (const f of ["scripts/changelog-ko.mjs", ...LOGS]) mkdirSync(dirname(join(dir, f)), { recursive: true });
    copyFileSync(join(ROOT, "scripts/changelog-ko.mjs"), join(dir, "scripts/changelog-ko.mjs"));
    for (const f of LOGS) writeFileSync(join(dir, f), EN);
    execFileSync(process.execPath, [join(dir, "scripts/changelog-ko.mjs")]);
    for (const f of LOGS) assert.equal(readFileSync(join(dir, f), "utf8"), KO, f);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
