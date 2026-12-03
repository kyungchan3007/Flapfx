// 작업 0215 (#254) · 0452 — 화면 코드의 모든 색 값(hex · rgb(a) · hsl(a))은 토큰으로
//   검사 함수 · 예외 목록은 커밋 전 검사와 같은 것: .agents/scripts/raw-color.mjs · .agents/raw-color-allow.json
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { findRawColors } from "../../../../.agents/scripts/raw-color.mjs";

const ROOT = resolve(__dirname, "../../../..");
// storybook/ 은 main 에 보내지 않음 — 그것만 없으면 빼고, 화면 코드 폴더는 없으면 실패
const STORYBOOK = existsSync(join(ROOT, "storybook")) ? ["storybook"] : [];
const DIRS = ["apps/web/src", "apps/admin/src", "packages/ui/src", ...STORYBOOK].map((d) => join(ROOT, d));

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    if (d.isDirectory()) return ["node_modules", "storybook-static", "dist"].includes(d.name) ? [] : files(p);
    return /\.(tsx?|css)$/.test(d.name) && !/\.test\.tsx?$/.test(d.name) ? [p] : [];
  });
}

describe("색 값은 토큰으로 (작업 0215 · 0452)", () => {
  it("화면 코드 · 스토리(web · admin · ui · storybook)에 직접 쓴 색이 없음 (예외 목록 제외)", () => {
    const bad = DIRS.flatMap(files)
      .map((f) => relative(ROOT, f))
      .filter((f) => findRawColors(readFileSync(join(ROOT, f), "utf8"), f).length > 0);
    expect(bad).toEqual([]);
  });
});
