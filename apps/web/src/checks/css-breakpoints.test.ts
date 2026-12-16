// 작업 0579 (#817 묶음 1) — 화면 폭 기준 · 움직임 줄이기 질의가 한 곳에서만 정해짐 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   휴대폰 < 640(Tailwind sm) · 태블릿 < 900(tokens.css 의 --breakpoint-tablet) · 그 위는 데스크톱 — 파일마다 숫자(639 · 639.98 · 640 · 899 · 900 · 901px)로 따로 적지 않음
//   움직임 줄이기 질의 문자열은 packages/ui/src/lib/motion/reduced-motion.ts 에만 · tsx 는 Tailwind 기본 motion-safe:
//   화면 모양 · 동작은 그대로(리팩터링)라 새 화면 테스트는 없음 — 소스 글자만 검사
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../../../..");
const SRC_DIRS = ["apps/web/src", "apps/admin/src", "packages/ui/src", "packages/shared/src"];

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (d.name === "node_modules" || d.name === ".next" || d.name === "out") return [];
    const p = join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
const all = SRC_DIRS.flatMap((d) => walk(join(ROOT, d)));
const rel = (f: string) => relative(ROOT, f);
const isTest = (f: string) => /\.test\.tsx?$/.test(f) || /\.stories\.tsx$/.test(f);
const css = all.filter((f) => f.endsWith(".css"));
const code = all.filter((f) => /\.tsx?$/.test(f) && !isTest(f));
const text = (f: string) => readFileSync(f, "utf8");
const stripCss = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const stripTs = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");

const LABEL = "639 · 639.98 · 640 · 899 · 900 · 901";
const EDGES = "639(?:\\.98)?|640|899|900|901";

describe("CSS 의 @media — 숫자 경계 없음 (이름 붙은 기준만)", () => {
  it("앱 · 패키지 CSS 를 읽음(검사가 비어 있지 않음)", () => {
    expect(css.length).toBeGreaterThan(20);
  });

  it(`(min|max)-width: ${LABEL}px 로 적은 @media 가 없음 — 휴대폰은 sm · 태블릿은 tablet`, () => {
    const re = new RegExp(`@media[^{]*(?:min|max)-width:\\s*(?:${EDGES})px`, "g");
    const hits = css.flatMap((f) => (stripCss(text(f)).match(re) ?? []).map((m) => `${rel(f)}: ${m.replace(/\s+/g, " ").slice(0, 70)}`));
    expect(hits).toEqual([]);
  });

  it(`범위 문법(width <= ${LABEL}px 등)으로 적은 숫자 경계도 없음`, () => {
    const re = new RegExp(`@media[^{]*\\bwidth\\s*[<>]=?\\s*(?:${EDGES})px`, "g");
    const hits = css.flatMap((f) => (stripCss(text(f)).match(re) ?? []).map((m) => `${rel(f)}: ${m.slice(0, 70)}`));
    expect(hits).toEqual([]);
  });

  it("이름 붙은 기준값은 packages/ui 토큰 한 곳 — @theme 에 --breakpoint-tablet: 56.25rem (휴대폰은 Tailwind 기본 sm 40rem)", () => {
    const tokens = stripCss(text(join(ROOT, "packages/ui/src/tokens.css")));
    expect(tokens).toMatch(/--breakpoint-tablet:\s*56\.25rem\s*;/);
    expect(tokens).not.toMatch(/--breakpoint-sm\s*:/); // 기본값 그대로 쓰므로 다시 정하지 않음
  });
});

describe("tsx 의 Tailwind 임의 조건 — 이름 붙은 조건으로", () => {
  it(`min-[N px]: · max-[N px]: (N = ${LABEL}) 같은 임의 경계가 없음 (sm: · max-sm: · tablet: 을 씀)`, () => {
    const re = new RegExp(`\\b(?:min|max)-\\[(?:${EDGES})px\\]`, "g");
    const hits = code.flatMap((f) => (text(f).match(re) ?? []).map((m) => `${rel(f)}: ${m}`));
    expect(hits).toEqual([]);
  });

  it("움직임 줄이기 임의 조건 [@media(prefers-reduced-motion:…)]: 이 없음 (motion-safe: 를 씀)", () => {
    const hits = code.filter((f) => /\[@media\(\s*prefers-reduced-motion/.test(text(f))).map(rel);
    expect(hits).toEqual([]);
  });
});

describe("움직임 줄이기 질의 문자열은 reduced-motion.ts 한 곳", () => {
  const ONLY = "packages/ui/src/lib/motion/reduced-motion.ts";

  it("reduced-motion.ts 가 질의 상수 · 함수를 가짐", () => {
    const s = stripTs(text(join(ROOT, ONLY)));
    expect(s).toMatch(/REDUCED_MOTION_QUERY\s*=\s*["']\(prefers-reduced-motion:\s*reduce\)["']/);
    expect(s).toMatch(/export function prefersReducedMotion\(/);
  });

  it("그 밖의 TS · TSX 에 prefers-reduced-motion 글자가 없음 (주석 제외 · CSS 의 표준 @media 묶음은 그대로)", () => {
    const hits = code.filter((f) => rel(f) !== ONLY && /prefers-reduced-motion/.test(stripTs(text(f)))).map(rel);
    expect(hits).toEqual([]);
  });

  it("직접 matchMedia 로 움직임 줄이기를 묻지 않고 prefersReducedMotion() · REDUCED_MOTION_QUERY 를 씀", () => {
    const hits = code.filter((f) => rel(f) !== ONLY && /matchMedia\(\s*["'`]\(prefers-reduced/.test(stripTs(text(f)))).map(rel);
    expect(hits).toEqual([]);
  });
});
