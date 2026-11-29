// 백엔드 역할 분담 검사 (작업 0127 · 0404) — 구조 규칙이 다시 깨지면 게이트가 잡음 (docs/architecture.md "백엔드 구조")
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = resolve(__dirname);
const API = resolve(SRC, "..");
const FEATURES = join(SRC, "features");

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const code = (f: string) => readFileSync(f, "utf8");
const isSource = (f: string) => f.endsWith(".ts") && !f.endsWith(".test.ts");
const sources = walk(SRC).filter(isSource);
const rel = (f: string) => relative(SRC, f).split(sep).join("/");

/** 가져오기 주소 — import type 은 실행 때 지워지므로 뺌 */
function specifiers(src: string): string[] {
  const body = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  const out: string[] = [];
  for (const m of body.matchAll(/^\s*(import|export)\s+(type\s+)?[^"';]*?from\s*["']([^"']+)["']/gm)) if (!m[2]) out.push(m[3]);
  for (const m of body.matchAll(/^\s*import\s*["']([^"']+)["']/gm)) out.push(m[1]);
  return out;
}

const resolveTs = (from: string, spec: string) => resolve(dirname(from), spec.endsWith(".ts") ? spec : `${spec}.ts`);

describe("백엔드 역할 분담 (작업 0127)", () => {
  it("라우트에 쿼리를 쓰지 않음 — store.ts 로", () => {
    const routes = readdirSync(FEATURES).map((d) => join(FEATURES, d, "routes.ts")).filter(existsSync);
    const bad = [...routes, join(SRC, "index.ts")].filter((f) => /\.prepare\(|drizzle\(|\.select\(|from "drizzle-orm/.test(code(f))).map(rel);
    expect(bad).toEqual([]);
  });

  it("생성한 바인딩 타입이 설정과 같음 — 바인딩을 바꾸면 npm run typegen", () => {
    const types = readFileSync(join(API, "worker-configuration.d.ts"), "utf8");
    const config = readFileSync(join(API, "wrangler.jsonc"), "utf8");
    for (const m of config.matchAll(/"binding":\s*"(\w+)"/g)) expect(types).toContain(`${m[1]}:`);
  });
});

describe("백엔드 구조 (작업 0404)", () => {
  it("store.ts 는 읽기 · 쓰기만 — 계산(Math · reduce · sort)은 순수 함수 파일로", () => {
    const bad = sources.filter((f) => f.endsWith(`${sep}store.ts`) && f.startsWith(FEATURES)).filter((f) => /Math\.|\.reduce\(|\.sort\(/.test(code(f))).map(rel);
    expect(bad).toEqual([]);
  });

  it("인증 머리글(authorization · x-admin-key)은 shared/http/auth.ts 에서만 읽음 — 라우트는 미들웨어를 씀", () => {
    const bad = sources.filter((f) => rel(f) !== "shared/http/auth.ts" && /header\(\s*["'](authorization|x-admin-key)["']/i.test(code(f))).map(rel);
    expect(bad).toEqual([]);
  });

  it("입력 검사는 validate() 하나로 — 라우트가 직접 safeParse 하지 않음", () => {
    const bad = sources.filter((f) => f.endsWith(`${sep}routes.ts`) && /\.safeParse\(/.test(code(f))).map(rel);
    expect(bad).toEqual([]);
  });

  it("도메인에 따로 만든 오류 클래스가 없음 — 외부 출처 실패는 shared/collect/source-error.ts 의 SourceError 하나", () => {
    const bad = sources.filter((f) => f.startsWith(FEATURES) && /class\s+\w+\s+extends\s+Error\b/.test(code(f))).map(rel);
    expect(bad).toEqual([]);
  });

  it("도메인끼리 서로 가져오지 않음 — 함께 쓰는 것은 shared · db · @hav/shared 로", () => {
    const bad: string[] = [];
    for (const f of sources.filter((p) => p.startsWith(FEATURES))) {
      const own = rel(f).split("/")[1];
      for (const s of specifiers(code(f)).filter((x) => x.startsWith("."))) {
        const target = rel(resolveTs(f, s));
        if (target.startsWith("features/") && target.split("/")[1] !== own) bad.push(`${rel(f)} → ${s}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("스크립트가 가져오는 쪽(features/*/sync · shared/plain)과 그 뒤로 이어지는 파일은 패키지를 가져오지 않음 · 상대 경로는 .ts 까지", () => {
    // node --experimental-strip-types 는 확장자 없는 경로 · node_modules 안 .ts 를 읽지 못함 (0325 사고) — 실제 시작 확인은 script-imports.test.ts
    // 예외 한 곳: ga4/sync/clicks.ts 가 packages/shared 의 이벤트 표를 상대 경로로 (패키지 이름을 쓸 수 없어서 · sdd 0404)
    const starts = sources.filter((f) => /^features\/[^/]+\/sync\//.test(rel(f)) || rel(f).startsWith("shared/plain/"));
    const seen = new Set<string>();
    const bad: string[] = [];
    const visit = (f: string) => {
      if (seen.has(f)) return;
      seen.add(f);
      for (const s of specifiers(code(f))) {
        if (s.startsWith("node:")) continue;
        if (!s.startsWith(".")) {
          bad.push(`${rel(f)} → ${s} (패키지)`);
          continue;
        }
        if (!s.endsWith(".ts")) bad.push(`${rel(f)} → ${s} (.ts 없음)`);
        const target = resolveTs(f, s);
        if (!target.startsWith(API)) {
          if (!(rel(f) === "features/ga4/sync/clicks.ts" && s.endsWith("packages/shared/src/domain/click-events.ts"))) bad.push(`${rel(f)} → ${s} (apps/api 밖)`);
          continue;
        }
        if (existsSync(target)) visit(target);
        else bad.push(`${rel(f)} → ${s} (파일 없음)`);
      }
    };
    starts.forEach(visit);
    expect(starts.length).toBeGreaterThan(10);
    expect(bad).toEqual([]);
  });

  it("features 바로 아래는 도메인 폴더만 · 도메인 안 하위 폴더는 정한 이름만(sources · sync · collect · fixtures)", () => {
    const loose = readdirSync(FEATURES).filter((n) => !statSync(join(FEATURES, n)).isDirectory());
    const subdirs = readdirSync(FEATURES).flatMap((d) => readdirSync(join(FEATURES, d)).filter((n) => statSync(join(FEATURES, d, n)).isDirectory()).map((n) => `${d}/${n}`));
    expect(loose).toEqual([]);
    expect(subdirs.filter((p) => !/\/(sources|sync|collect|fixtures)$/.test(p))).toEqual([]);
  });
});
