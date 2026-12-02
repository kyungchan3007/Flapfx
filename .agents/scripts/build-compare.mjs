// 결과물 비교 (작업 0425 추가) — 의존성만 바뀐 main 대상 PR 은 실제 결과물(사이트 · API Worker 묶음)을 대 보고 e2e 여부를 최종 결정
//   갈림점 상태와 PR 상태로 같은 빌드를 해서 파일 목록 + 해시를 비교 · 같으면 e2e 건너뜀 · 다르거나 실패하거나 비면 전체 (애매하면 돌림)
//   순수 함수(compareBuilds · compareDecision · shouldCompareBuilds)와, 빌드를 돌리는 compareFromGit 로 나뉨
//   CLI: node .agents/scripts/build-compare.mjs → { needed, reason } JSON 한 줄 (빌드 로그는 stderr · e2e-select.mjs 가 부름)
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { isQuiet } from "./lockfile-impact.mjs";
import { ROOT, baseRef, git } from "./lib.mjs";

/**
 * 빌드마다 바뀌는 값 — 비교 전에 경로 · 내용에서 가림 (g 플래그)
 *   근거: Next 가 빌드마다 새 buildId(21자 무작위)를 만들어 `_next/static/<id>/` 폴더 이름 · HTML(RSC 본문)의 "b":"<id>" 에 씀.
 *   실제로 무엇이 더 바뀌는지는 6단계(실제 빌드 비교)에서 확인해 여기에 더한다. Worker 묶음(wrangler dry-run)에는 시각 · 번호를 넣지 않는 것으로 알고 있음(미확인).
 */
export const MASK_PATTERNS = [
  /(_next\/static\/)[A-Za-z0-9_-]{21}(?=\/)/g,
  /"b":"[A-Za-z0-9_-]{21}"/g,
  /"buildId":"[A-Za-z0-9_-]{21}"/g,
];

const MASK = "<빌드값>";
const maskText = (text, patterns) => patterns.reduce((t, re) => t.replace(re, MASK), text);

/** 폴더 아래 모든 파일의 상대경로(슬래시) 정렬 목록 — 없는 폴더는 빈 목록 */
function listFiles(dir) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const out = [];
  const walk = (rel) => {
    for (const e of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(r);
      else if (e.isFile()) out.push(r);
    }
  };
  walk("");
  return out.sort();
}

/** 파일 하나의 비교 키 — 글자 파일은 가린 뒤 해시 · 바이너리(NUL 포함)는 바이트 해시 */
function fingerprint(dir, rel, patterns) {
  const buf = readFileSync(join(dir, rel.split("/").join(sep)));
  const binary = buf.subarray(0, 8000).includes(0);
  const data = binary || patterns.length === 0 ? buf : Buffer.from(maskText(buf.toString("utf8"), patterns));
  return createHash("sha256").update(data).digest("hex");
}

function snapshot(dir, patterns) {
  const map = new Map();
  for (const rel of listFiles(dir)) {
    let key = maskText(rel, patterns);
    while (map.has(key)) key += "#"; // 가린 뒤 이름이 겹치면 구분
    map.set(key, { rel, hash: fingerprint(dir, rel, patterns) });
  }
  return map;
}

/**
 * @param {{ baseDir: string, headDir: string, maskPatterns?: RegExp[] }} o
 * @returns {{ same: boolean, changed: string[], added: string[], removed: string[], count: number }}
 */
export function compareBuilds({ baseDir, headDir, maskPatterns = [] }) {
  const base = snapshot(baseDir, maskPatterns);
  const head = snapshot(headDir, maskPatterns);
  const changed = [];
  const added = [];
  const removed = [];
  for (const [key, h] of head) {
    const b = base.get(key);
    if (!b) added.push(h.rel);
    else if (b.hash !== h.hash) changed.push(h.rel);
  }
  for (const [key, b] of base) if (!head.has(key)) removed.push(b.rel);
  return { same: changed.length + added.length + removed.length === 0, changed: changed.sort(), added: added.sort(), removed: removed.sort(), count: head.size };
}

const sample = (list, max = 3) => (list.length > max ? `${list.slice(0, max).join(", ")} 외 ${list.length - max}개` : list.join(", "));

/** @returns {{ needed: boolean, reason: string }} */
export function compareDecision({ baseDir, headDir, baseBuildOk, headBuildOk, maskPatterns = [] }) {
  if (!baseBuildOk || !headBuildOk) {
    const who = !baseBuildOk && !headBuildOk ? "기준 · PR 둘 다" : !baseBuildOk ? "기준(갈림점)" : "PR";
    return { needed: true, reason: `e2e 전체 — 빌드 실패(${who}) 라 결과물을 비교하지 못함` };
  }
  if (listFiles(baseDir).length === 0 || listFiles(headDir).length === 0) return { needed: true, reason: "e2e 전체 — 빌드 결과 폴더가 비어 있어 비교하지 못함" };
  const r = compareBuilds({ baseDir, headDir, maskPatterns });
  if (r.same) return { needed: false, reason: `e2e 건너뜀 — 결과물 같음(파일 ${r.count}개 비교)` };
  const diffs = [...r.changed, ...r.added.map((f) => `${f}(생김)`), ...r.removed.map((f) => `${f}(없어짐)`)];
  return { needed: true, reason: `e2e 전체 — 결과물이 달라진 파일 ${diffs.length}개 (예: ${sample(diffs)})` };
}

const isDependencyFile = (f) => f === "package-lock.json" || f === "package.json" || f.endsWith("/package.json");

/**
 * 결과물 비교를 할지 — main 대상 · 의존성 판정 필요 · 바뀐 것이 의존성과 e2e 불필요 파일뿐일 때만
 * @param {{ files: string[], decision: { needed: boolean, full?: boolean }, labels?: string[], target: string }} o
 * @returns {{ compare: boolean, reason: string }}
 */
export function shouldCompareBuilds({ files, decision, labels = [], target }) {
  if (target !== "main") return { compare: false, reason: "대상이 main 이 아니라 결과물 비교 안 함" };
  if (labels.includes("full-e2e") || decision.full) return { compare: false, reason: "full-e2e 라벨이라 비교 없이 전체" };
  if (!decision.needed) return { compare: false, reason: "판정이 불필요라 빌드 없이 건너뜀" };
  const source = files.filter((f) => !isDependencyFile(f) && !isQuiet(f));
  if (source.length > 0) return { compare: false, reason: `앱 · 패키지 소스가 섞여 비교 없이 전체(${sample(source, 2)})` };
  if (!files.some(isDependencyFile)) return { compare: false, reason: "의존성 파일이 바뀌지 않아 비교 없이 전체" };
  return { compare: true, reason: "의존성만 바뀌어 결과물을 비교" };
}

// ───────── 빌드 실행 (CI · main 대상 PR) ─────────
const OUTPUTS = [
  { label: "사이트", dir: "apps/web/out" }, // next.config.ts output: "export"
  { label: "API Worker", dir: "apps/api/dist" }, // wrangler deploy --dry-run --outdir dist
];

function run(cmd, args, cwd) {
  console.error(`▶ (${cwd.replace(ROOT, ".")}) ${cmd} ${args.join(" ")}`);
  // 빌드 로그는 stderr 로 — 이 스크립트의 stdout 은 JSON 한 줄만
  return spawnSync(cmd, args, { cwd, stdio: ["ignore", process.stderr.fd, process.stderr.fd] }).status === 0;
}

const buildHere = (cwd) => {
  for (const o of OUTPUTS) rmSync(join(cwd, o.dir), { recursive: true, force: true });
  return run("npx", ["turbo", "run", "build", "--filter=./apps/web", "--filter=./apps/api"], cwd);
};

/** 갈림점 상태(저장소 안 .tmp 의 git worktree)와 지금 상태를 빌드해 비교 — 어떤 실패도 "전체"로 */
export function compareFromGit(cwd = ROOT, env = process.env) {
  const base = baseRef(cwd, env);
  if (!base) return { needed: true, reason: "e2e 전체 — 갈림점을 찾지 못해 결과물을 비교하지 못함" };
  const tmp = join(cwd, ".tmp", "build-compare");
  const baseTree = join(tmp, "base");
  try {
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
    if (!run("git", ["worktree", "add", "--detach", baseTree, base], cwd)) return { needed: true, reason: "e2e 전체 — 갈림점 폴더를 만들지 못함" };
    const baseOk = run("npm", ["ci"], baseTree) && buildHere(baseTree);
    const headOk = buildHere(cwd);
    const results = OUTPUTS.map((o) => ({ ...o, ...compareDecision({ baseDir: join(baseTree, o.dir), headDir: join(cwd, o.dir), baseBuildOk: baseOk, headBuildOk: headOk, maskPatterns: MASK_PATTERNS }) }));
    const diff = results.find((r) => r.needed);
    if (diff) return { needed: true, reason: `${diff.reason} — ${diff.label}` };
    return { needed: false, reason: `e2e 건너뜀 — 의존성 변경, 사이트 · API 결과물 같음(${results.map((r) => `${r.label} ${r.reason.replace(/^e2e 건너뜀 — 결과물 같음/, "")}`).join(" · ")})` };
  } catch (e) {
    return { needed: true, reason: `e2e 전체 — 결과물 비교 실패(${e.message})` };
  } finally {
    git(["worktree", "remove", "--force", baseTree], cwd);
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(compareFromGit()));
