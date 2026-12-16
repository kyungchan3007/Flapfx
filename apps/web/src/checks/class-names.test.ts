// 작업 0582 (#817 묶음 2) — 반복 글자 모양은 이름 하나로 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   보조 설명 글 · 가는 선은 packages/ui/src/tokens.css 의 @utility (text-note · mid-line) · 섹션 제목 셋은 apps/web/src/shared/text/heading.ts 의 상수
//   화면 모양 · 동작은 그대로(리팩터링)라 새 화면 테스트는 없음 — 소스 글자만 검사
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../../../..");
const HEADING = "apps/web/src/shared/text/heading.ts";

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (d.name === "node_modules" || d.name === ".next" || d.name === "out") return [];
    const p = join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
const rel = (f: string) => relative(ROOT, f);
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
const code = ["apps/web/src", "apps/admin/src", "packages/ui/src"]
  .flatMap((d) => walk(join(ROOT, d)))
  .filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f) && rel(f) !== HEADING);
const hits = (re: RegExp) => code.flatMap((f) => strip(readFileSync(f, "utf8")).split("\n").flatMap((line) => (re.test(line) ? [`${rel(f)}: ${line.trim().slice(0, 80)}`] : [])));

const SECTION_TITLE = "font-display text-[1.75rem] leading-tight font-extrabold tracking-display text-fg sm:text-[2.25rem]";
const SUB_TITLE = "text-[1.375rem] font-bold tracking-display text-fg sm:text-[1.75rem]";
const SHEET_TITLE = "text-[1.25rem] font-bold text-fg";
const literal = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

describe("반복 글자 모양 — 코드에 직접 적지 않음", () => {
  it("코드 파일을 읽음(검사가 비어 있지 않음)", () => {
    expect(code.length).toBeGreaterThan(100);
  });

  it("보조 설명 글(text-small text-fg-2)은 text-note", () => {
    expect(hits(/(?<![\w:-])text-small text-fg-2(?![\w/-])/)).toEqual([]);
  });

  it("안내판 가운데 가는 선은 mid-line", () => {
    expect(hits(new RegExp(literal("absolute inset-x-0 top-1/2 -z-10 h-px bg-on-band")))).toEqual([]);
  });

  it("큰 섹션 제목은 SECTION_TITLE", () => {
    expect(hits(new RegExp(literal(SECTION_TITLE)))).toEqual([]);
  });

  it("작은 섹션 제목은 SUB_TITLE", () => {
    expect(hits(new RegExp(literal(SUB_TITLE)))).toEqual([]);
  });

  // 뒤에 hover: 가 붙는 것은 같은 글자 크기를 쓰는 둥근 이동 단추(country-side NAV)라 제목이 아님
  it("시트 제목은 SHEET_TITLE", () => {
    expect(hits(new RegExp(`${literal(SHEET_TITLE)}(?![\\w/-]| hover:)`))).toEqual([]);
  });
});

describe("이름이 정해지는 곳", () => {
  const tokens = readFileSync(join(ROOT, "packages/ui/src/tokens.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const utility = (name: string) => new RegExp(`@utility\\s+${name}\\s*\\{([^}]*)\\}`).exec(tokens)?.[1] ?? "";

  it("tokens.css 에 @utility text-note(작은 글 · fg-2) · mid-line", () => {
    expect(utility("text-note")).toMatch(/text-small/);
    expect(utility("text-note")).toMatch(/fg-2/);
    expect(utility("mid-line")).not.toBe("");
  });

  it("heading.ts 의 상수 셋은 지금 화면의 클래스 그대로", () => {
    expect(existsSync(join(ROOT, HEADING)), HEADING).toBe(true);
    const src = readFileSync(join(ROOT, HEADING), "utf8");
    for (const [name, value] of Object.entries({ SECTION_TITLE, SUB_TITLE, SHEET_TITLE })) {
      expect(src, name).toMatch(new RegExp(`export const ${name}\\s*=\\s*"${literal(value)}"`));
    }
  });
});
