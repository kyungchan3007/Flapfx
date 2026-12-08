// import 그래프로 e2e 고르기 보완 (작업 0499 2단계) — 바뀐 파일 → (추이적으로) import 하는 app/**/page.tsx → 그 주소를 여는 spec
//   e2e-select.mjs 가 연결표와 합집합으로 씀 · 그래프를 못 만들면 throw → 호출한 쪽이 전체 e2e 로 돌게
//   읽는 범위: apps/web/src · packages/*/src (정적 import · export from · import() · 상대 경로 · "@/" · 워크스페이스 이름(@hav/ui 등))
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

const WEB_SRC = "apps/web/src";
const APP = `${WEB_SRC}/app`;
const PAGE = /^apps\/web\/src\/app\/(?:.*\/)?page\.tsx$/;
const SOURCE = /\.(?:tsx?|mjs|cjs|jsx?|css)$/;
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)(["'])([^"'\n]+)\1/g;
const CSS_IMPORT = /@import\s+(?:url\(\s*)?(["'])([^"'\n]+)\1/g; // CSS 의 @import (globals.css 가 tokens.css 를 이음)
const EXTS = ["", ".ts", ".tsx", ".mjs", ".js", ".jsx", ".css"];

/** "apps/web/src/app/prices/[code]/page.tsx" → "/prices/[code]" */
export function routeOf(pagePath) {
  const rel = pagePath.slice(APP.length).replace(/\/?page\.tsx$/, "");
  return rel === "" ? "/" : rel.startsWith("/") ? rel : `/${rel}`;
}

function walk(root, dir, out) {
  const abs = join(root, dir);
  if (!existsSync(abs)) return;
  for (const name of readdirSync(abs)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const rel = `${dir}/${name}`;
    const st = statSync(join(root, rel));
    if (st.isDirectory()) walk(root, rel, out);
    else if (SOURCE.test(name)) out.push(rel);
  }
}

/** @hav/ui/lib/x → packages/ui/src/lib/x 같은 워크스페이스 이름 풀이 (package.json exports) */
function workspaces(root) {
  const map = new Map();
  const dir = join(root, "packages");
  if (!existsSync(dir)) return map;
  for (const name of readdirSync(dir)) {
    try {
      const pkg = JSON.parse(readFileSync(join(dir, name, "package.json"), "utf8"));
      map.set(pkg.name, { dir: `packages/${name}`, exports: pkg.exports ?? {} });
    } catch {
      /* package.json 없는 폴더는 건너뜀 */
    }
  }
  return map;
}

function fromExports(ws, sub) {
  const key = sub ? `./${sub}` : ".";
  const exact = ws.exports[key];
  if (typeof exact === "string") return `${ws.dir}/${exact.replace(/^\.\//, "")}`;
  for (const [pattern, target] of Object.entries(ws.exports)) {
    const star = pattern.indexOf("*");
    if (star < 0 || typeof target !== "string") continue;
    const head = pattern.slice(0, star);
    const tail = pattern.slice(star + 1);
    if (key.startsWith(head) && key.endsWith(tail) && key.length >= head.length + tail.length) {
      return `${ws.dir}/${target.replace(/^\.\//, "").replace("*", key.slice(head.length, key.length - tail.length))}`;
    }
  }
  return null;
}

function resolveSpec(spec, from, files, spaces) {
  let base = null;
  if (spec.startsWith(".")) base = posix.normalize(posix.join(posix.dirname(from), spec));
  else if (spec.startsWith("@/")) base = `${WEB_SRC}/${spec.slice(2)}`;
  else if (spec.startsWith("@")) {
    const [scope, name, ...rest] = spec.split("/");
    const ws = spaces.get(`${scope}/${name}`);
    if (ws) base = fromExports(ws, rest.join("/"));
  }
  if (base === null) return null;
  for (const ext of EXTS) if (files.has(base + ext)) return base + ext;
  for (const ext of EXTS.slice(1)) if (files.has(`${base}/index${ext}`)) return `${base}/index${ext}`;
  return null;
}

function buildGraph(root) {
  const list = [];
  walk(root, WEB_SRC, list);
  const pkgs = join(root, "packages");
  if (existsSync(pkgs)) for (const name of readdirSync(pkgs)) walk(root, `packages/${name}/src`, list);
  const files = new Set(list);
  const spaces = workspaces(root);
  const importers = new Map(); // 파일 → 그 파일을 import 하는 파일들
  for (const file of list) {
    let text = "";
    try {
      text = readFileSync(join(root, file), "utf8");
    } catch {
      continue;
    }
    for (const m of text.matchAll(file.endsWith(".css") ? CSS_IMPORT : IMPORT)) {
      const to = resolveSpec(m[2], file, files, spaces);
      if (to === null) continue;
      if (!importers.has(to)) importers.set(to, new Set());
      importers.get(to).add(file);
    }
  }
  return { list, importers };
}

/** 바뀐 파일을 (추이적으로) import 하는 페이지 경로 — 이름순 · 중복 없음 */
export function pagesReaching(files, { root }) {
  const { list, importers } = buildGraph(root);
  const allPages = list.filter((f) => PAGE.test(f));
  const hit = new Set();
  const seen = new Set();
  const queue = [];
  const reachAll = () => allPages.forEach((p) => hit.add(p));
  for (const f of files) {
    if (f === `${APP}/layout.tsx` || f === `${APP}/globals.css`) reachAll();
    else if (f.startsWith(`${APP}/`) && f.endsWith("/layout.tsx")) {
      const dir = f.slice(0, f.length - "layout.tsx".length);
      allPages.filter((p) => p.startsWith(dir)).forEach((p) => hit.add(p));
    }
    if (PAGE.test(f) && existsSync(join(root, f))) hit.add(f);
    queue.push(f);
  }
  while (queue.length > 0) {
    const cur = queue.pop();
    if (seen.has(cur)) continue;
    seen.add(cur);
    if (PAGE.test(cur)) hit.add(cur);
    if (cur === `${APP}/layout.tsx`) reachAll(); // 루트 레이아웃에 닿으면 모든 페이지
    else if (cur.startsWith(`${APP}/`) && cur.endsWith("/layout.tsx")) {
      const dir = cur.slice(0, cur.length - "layout.tsx".length);
      allPages.filter((p) => p.startsWith(dir)).forEach((p) => hit.add(p));
    }
    for (const up of importers.get(cur) ?? []) queue.push(up);
  }
  return [...hit].sort();
}

const GOTO = /goto\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/g;

function segmentsOf(path) {
  return path.split(/[?#]/)[0].split("/").filter(Boolean);
}

function opens(routeSegs, pathSegs) {
  if (routeSegs.length !== pathSegs.length) return false;
  return routeSegs.every((seg, i) => /^\[.+\]$/.test(seg) || pathSegs[i].includes("${") || seg === pathSegs[i]);
}

/** apps/web/e2e 의 spec 중 goto("/경로") 가 그 페이지를 여는 것 — 이름순 */
export function specsOpening(pages, { root }) {
  if (pages.length === 0) return [];
  const routes = pages.map((p) => segmentsOf(routeOf(p)));
  const dir = join(root, "apps/web/e2e");
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".spec.ts")) continue;
    const text = readFileSync(join(dir, name), "utf8");
    const paths = [...text.matchAll(GOTO)].map((m) => m[2]).filter((p) => p.startsWith("/"));
    if (paths.some((p) => routes.some((r) => opens(r, segmentsOf(p))))) out.push(name);
  }
  return out;
}

/** 바뀐 파일 → { pages, specs } · 앱 폴더가 없으면 throw */
export function graphSpecs(files, { root }) {
  if (!existsSync(join(root, APP))) throw new Error(`${APP} 가 없어 import 그래프를 만들 수 없음`);
  const pages = pagesReaching(files, { root });
  return { pages, specs: specsOpening(pages, { root }) };
}
