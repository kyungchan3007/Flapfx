// e2e 가 필요한가 — 바뀐 파일 목록으로 판정하는 순수 함수 (작업 0243)
//   화면 · 빌드에 영향이 없는 것 뿐이면 false: .agents/** · docs/** · *.md(어느 폴더든) · apps/api/data/** · rigs/** (rigs/ 는 작업 0244)
//   그 밖이 하나라도 있으면 true (.github/** · package.json · apps/** 소스 · packages/** 포함) · 빈 목록은 false
//   폴더 이름은 "폴더 경계(/)"까지 맞아야 함 — .agentsx/ · docsx/ · apps/api/data-loader.ts 는 그 밖(true)
const NO_E2E_PREFIXES = [".agents/", "docs/", "apps/api/data/", "rigs/"];

function isQuietFile(file) {
  return file.endsWith(".md") || NO_E2E_PREFIXES.some((p) => file.startsWith(p));
}

/** @param {string[]} files 저장소 루트 기준 바뀐 파일 경로 */
export function e2eNeeded(files) {
  return files.some((f) => !isQuietFile(f));
}

// ───────── 작업 0425 — 내용까지 보는 판정 (lockfile-impact.mjs) ─────────
//   위 e2eNeeded 는 파일 종류만 보는 보수적 판정(판정을 못 할 때의 대비). CLI · 게이트는 decideFromGit 를 씀
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { e2eDecision } from "./lockfile-impact.mjs";
import { readLabels } from "./design-pr.mjs";
import { ROOT, baseRef, changedFiles, git } from "./lib.mjs";

const parse = (text) => {
  try { return JSON.parse(text); } catch { return null; }
};

/** 기준점과 지금의 lockfile · package.json 을 읽어 판정 — 읽지 못하면 파일 종류 판정으로 (애매하면 필요) */
export function decideFromGit(cwd = ROOT, env = process.env) {
  const files = changedFiles(cwd, env);
  const labels = readLabels(env.GITHUB_EVENT_PATH);
  try {
    const roles = parse(readFileSync(join(cwd, ".agents", "dep-roles.json"), "utf8"));
    if (!roles) throw new Error("dep-roles.json 을 읽지 못함");
    const base = baseRef(cwd, env);
    const readBase = (path) => (base ? parse(git(["show", `${base}:${path}`], cwd)) : null);
    const readHead = (path) => (existsSync(join(cwd, path)) ? parse(readFileSync(join(cwd, path), "utf8")) : null);
    const packageJsons = {};
    for (const f of files) if (f === "package.json" || f.endsWith("/package.json")) packageJsons[f] = { base: readBase(f), head: readHead(f) };
    const lock = files.includes("package-lock.json");
    return e2eDecision({ files, baseLock: lock ? readBase("package-lock.json") : null, headLock: lock ? readHead("package-lock.json") : null, packageJsons, roles, labels });
  } catch (e) {
    const full = labels.includes("full-e2e");
    const needed = full || e2eNeeded(files);
    return { needed, full, reason: `${needed ? "e2e 필요" : "e2e 건너뜀"} — 내용 판정 실패(${e.message})로 파일 종류만 봄` };
  }
}

// CLI: node .agents/scripts/e2e-needed.mjs → { needed, full, reason } JSON 한 줄
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(decideFromGit()));
