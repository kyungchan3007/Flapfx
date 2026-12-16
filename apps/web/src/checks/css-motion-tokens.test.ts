// 작업 0583 (#817 묶음 3) — 여러 파일에 겹치는 움직임 값은 토큰 하나 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   --duration-quick(0.2s) · --ease-rise · 이미 있던 --ease-out-soft — 시즌 화면(home/blackfriday · home/dec-sea)은 그대로
//   화면 모양 · 움직임은 그대로(리팩터링)라 새 화면 테스트는 없음 — CSS 글자만 검사(주석 · tokens.css 의 토큰 정의 줄 제외)
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../../../..");
const TOKENS = "packages/ui/src/tokens.css";
const SEASON = /\/features\/home\/(blackfriday|dec-sea)\//;

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (d.name === "node_modules" || d.name === ".next" || d.name === "out") return [];
    const p = join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
const rel = (f: string) => relative(ROOT, f);
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ""));
const css = ["apps/web/src", "apps/admin/src", "packages/ui/src"].flatMap((d) => walk(join(ROOT, d))).filter((f) => f.endsWith(".css") && !SEASON.test(rel(f)));
const lines = (f: string) => {
  const s = strip(readFileSync(f, "utf8"));
  return (rel(f) === TOKENS ? s.replace(/--[\w-]+\s*:[^;{}]*;/g, "") : s).replace(/animation-delay\s*:[^;{}]*/g, "").split("\n"); // 늦춤(delay)은 전환 시간이 아니라 그대로
};
const hits = (re: RegExp) => css.flatMap((f) => lines(f).flatMap((line, i) => [...line.matchAll(re)].map((m) => `${rel(f)}:${i + 1}: ${m[0].trim()}`)));

describe("CSS 의 겹치는 움직임 값 — 직접 적지 않음", () => {
  it("앱 · 공통 CSS 를 읽음(검사가 비어 있지 않음)", () => {
    expect(css.length).toBeGreaterThan(20);
  });

  it("전환 시간 0.2s · .2s · 200ms 는 var(--duration-quick)", () => {
    expect(hits(/(?<![\w.-])(?:0?\.20?s|200ms)(?![\w-])/g)).toEqual([]);
  });

  it("떠오름 곡선 cubic-bezier(0.2, 0.7, 0.2, 1) 은 var(--ease-rise)", () => {
    expect(hits(/cubic-bezier\(\s*0?\.2\s*,\s*0?\.7\s*,\s*0?\.2\s*,\s*1(?:\.0)?\s*\)/g)).toEqual([]);
  });

  it("cubic-bezier(0.22, 1, 0.36, 1) 은 var(--ease-out-soft)", () => {
    expect(hits(/cubic-bezier\(\s*0?\.22\s*,\s*1(?:\.0)?\s*,\s*0?\.36\s*,\s*1(?:\.0)?\s*\)/g)).toEqual([]);
  });
});

describe("토큰이 정해지는 곳 — tokens.css (값은 지금 화면 그대로)", () => {
  const tokens = strip(readFileSync(join(ROOT, TOKENS), "utf8"));

  it("--duration-quick: 0.2s", () => {
    expect(tokens).toMatch(/--duration-quick\s*:\s*(?:0?\.2s|200ms)\s*;/);
  });

  it("--ease-rise: cubic-bezier(0.2, 0.7, 0.2, 1)", () => {
    expect(tokens).toMatch(/--ease-rise\s*:\s*cubic-bezier\(\s*0?\.2\s*,\s*0?\.7\s*,\s*0?\.2\s*,\s*1\s*\)\s*;/);
  });

  it("--ease-out-soft 값은 그대로", () => {
    expect(tokens).toMatch(/--ease-out-soft\s*:\s*cubic-bezier\(\s*0\.22\s*,\s*1\s*,\s*0\.36\s*,\s*1\s*\)\s*;/);
  });
});
