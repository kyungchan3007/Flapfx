// 작업 0526 — 방문자에게 보이는 글에 "Frankfurter (예비)" · "예비 Frankfurter" · "예비 출처(Frankfurter)" 가 남지 않음 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 예비 출처 표시 이름은 "해외 중앙은행 공개 환율" (예비 글자 없이 · 22개 통화 · 소개 페이지 포함 · 사용자 결정 12-09)
// builder: criteria.ts · packages/shared currency.ts SOURCE_NAME 등을 고침 · 코드 주석(//)은 검사하지 않음 — 따옴표 · 백틱 글에서만 찾음
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "../../../..");
const DIRS = ["apps/web/src", "packages/shared/src", "packages/ui/src"];
const OLD = /Frankfurter \(예비\)|예비 Frankfurter|예비 출처\(Frankfurter\)/;

function walk(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(n) && !/\.(test|stories)\.tsx?$/.test(n)) out.push(p);
  }
  return out;
}

describe("옛 예비 출처 표시 이름이 남지 않음", () => {
  it("웹 · 공유 · UI 소스의 글(주석 제외)에 없음", () => {
    const bad: string[] = [];
    for (const d of DIRS)
      for (const f of walk(join(ROOT, d))) {
        const code = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/.*$/gm, "");
        if (OLD.test(code)) bad.push(f.replace(ROOT, ""));
      }
    expect(bad, "고칠 파일").toEqual([]);
  });
});
