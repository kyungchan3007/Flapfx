// 게이트 e2e 판정 (작업 0425) — 바뀐 것이 운영 결과물(사이트 빌드 결과 · API Worker 묶음)에 영향을 줄 수 있는가
//   기준: .agents/dep-roles.json (운영 워크스페이스 · 빌드 도구 · 검사 도구) · 애매하면 필요
//   lockfile 은 버전이 바뀐 · 생긴 · 없어진 패키지마다 "누가 끌어왔는지"를 위로 따라가 워크스페이스 직접 의존성을 찾아 분류
//   e2eDecision({ files, baseLock, headLock, packageJsons, roles, labels }) → { needed, full, reason(한 줄) }
//   CLI 가 아니라 순수 함수 — 파일 · git 읽기는 e2e-needed.mjs 의 decideFromGit 가 함
import { isQuietPath } from "./quiet-paths.mjs"; // 조용한 경로 목록은 한 곳(quiet-paths.mjs · 작업 0428) · 워크플로(.github/)만 이쪽에서 더함
const EXTRA_QUIET = [".github/"];
const DEP_SECTIONS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];
const EDGE_SECTIONS = ["dependencies", "optionalDependencies", "peerDependencies"]; // 설치된 패키지가 끌어오는 줄 (워크스페이스는 devDependencies 도)

export const isQuiet = (f) => isQuietPath(f, EXTRA_QUIET);
const isWorkspaceKey = (k) => !k.includes("node_modules/");
const nameOf = (key) => key.slice(key.lastIndexOf("node_modules/") + "node_modules/".length);

function matchesName(list, name) {
  return (list ?? []).some((p) => (p.endsWith("*") ? name.startsWith(p.slice(0, -1)) : p === name));
}

/** 워크스페이스 W 의 직접 의존성 D(칸 S)가 e2e 를 부르는가 — true 필요 · false 검사 도구뿐 */
function classify(workspace, direct, section, roles) {
  if (matchesName(roles.buildTools, direct)) return { needed: true, why: "빌드 도구" };
  if ((roles.productionWorkspaces ?? []).includes(workspace) && section !== "devDependencies") return { needed: true, why: `${workspace} 운영 의존성` };
  if (matchesName(roles.checkTools, direct)) return { needed: false, why: "검사 도구" };
  return { needed: true, why: `${workspace || "루트"} 의 목록 밖 도구` };
}

/** Node 가 이름을 찾는 순서: <key>/node_modules/<name> → 위 폴더 → … → node_modules/<name> */
function resolveDep(packages, fromKey, name) {
  let dir = fromKey;
  for (;;) {
    const candidate = dir === "" ? `node_modules/${name}` : `${dir}/node_modules/${name}`;
    if (packages[candidate]) return candidate;
    if (dir === "") return null;
    const idx = dir.lastIndexOf("/node_modules/");
    dir = idx >= 0 ? dir.slice(0, idx) : ""; // 중첩 경로는 한 칸 위로 · 워크스페이스는 루트로
  }
}

/** 자식 키 → [{ parent, section }] (워크스페이스 링크 · 못 찾은 의존은 건너뜀) */
function buildParents(lock) {
  const packages = lock.packages ?? {};
  const parents = new Map();
  for (const [key, entry] of Object.entries(packages)) {
    if (!entry || entry.link) continue;
    const sections = isWorkspaceKey(key) ? DEP_SECTIONS : EDGE_SECTIONS;
    for (const section of sections) {
      for (const dep of Object.keys(entry[section] ?? {})) {
        const child = resolveDep(packages, key, dep);
        if (!child || packages[child]?.link) continue;
        if (!parents.has(child)) parents.set(child, []);
        parents.get(child).push({ parent: key, section });
      }
    }
  }
  return parents;
}

/** startKey 를 끌어온 워크스페이스 직접 의존성들 */
function traceUp(parents, startKey) {
  const found = [];
  const seen = new Set([startKey]);
  const queue = [startKey];
  while (queue.length > 0) {
    const child = queue.shift();
    for (const { parent, section } of parents.get(child) ?? []) {
      if (isWorkspaceKey(parent)) found.push({ workspace: parent, direct: nameOf(child), section });
      else if (!seen.has(parent)) { seen.add(parent); queue.push(parent); }
    }
  }
  return found;
}

/** 버전이 바뀐 · 생긴 · 없어진 패키지 (이름 · 키) 와 의존 줄이 바뀐 워크스페이스 직접 의존성 */
function lockChanges(base, head) {
  const bp = base.packages ?? {};
  const hp = head.packages ?? {};
  const pkgs = [];
  const direct = [];
  for (const key of new Set([...Object.keys(bp), ...Object.keys(hp)])) {
    const b = bp[key];
    const h = hp[key];
    if (isWorkspaceKey(key)) {
      for (const section of DEP_SECTIONS) {
        const bd = b?.[section] ?? {};
        const hd = h?.[section] ?? {};
        for (const name of new Set([...Object.keys(bd), ...Object.keys(hd)])) {
          if (bd[name] !== hd[name]) direct.push({ workspace: key, direct: name, section });
        }
      }
    } else if (!b?.link && !h?.link && b?.version !== h?.version) {
      pkgs.push({ name: nameOf(key), key, inBase: Boolean(b), inHead: Boolean(h) });
    }
  }
  return { pkgs, direct };
}

const short = (names, max = 4) => (names.length > max ? `${names.slice(0, max).join(", ")} 외 ${names.length - max}개` : names.join(", "));

/** lockfile 판정 → { needed: [이유], skipped: [이름] } */
function judgeLock(baseLock, headLock, roles) {
  const out = { needed: [], skipped: [] };
  if (!baseLock?.packages || !headLock?.packages) {
    out.needed.push("package-lock.json 을 비교하지 못함");
    return out;
  }
  const { pkgs, direct } = lockChanges(baseLock, headLock);
  const parentsBase = buildParents(baseLock);
  const parentsHead = buildParents(headLock);
  for (const d of direct) {
    const c = classify(d.workspace, d.direct, d.section, roles);
    if (c.needed) out.needed.push(`${d.direct}(${c.why})`);
    else out.skipped.push(`${d.direct}(${c.why}만)`);
  }
  for (const p of pkgs) {
    const traces = [];
    if (p.inHead) traces.push(...traceUp(parentsHead, p.key));
    if (p.inBase) traces.push(...traceUp(parentsBase, p.key));
    if (traces.length === 0) { out.needed.push(`${p.name}(끌어온 곳을 찾지 못함)`); continue; }
    const hit = traces.map((t) => ({ t, c: classify(t.workspace, t.direct, t.section, roles) })).find((x) => x.c.needed);
    if (hit) {
      const via = hit.t.direct === p.name ? "" : ` ← ${hit.t.direct}`;
      out.needed.push(`${p.name}${via}(${hit.c.why})`);
    } else out.skipped.push(`${p.name}(검사 도구만)`);
  }
  return out;
}

/** package.json 하나의 바뀐 줄 판정 */
function judgePackageJson(file, entry, roles) {
  if (!entry?.head || typeof entry.head !== "object") return { needed: [`${file} 을 읽지 못함`], skipped: [] };
  const base = entry.base && typeof entry.base === "object" ? entry.base : {};
  const head = entry.head;
  const workspace = file === "package.json" ? "" : file.replace(/\/package\.json$/, "");
  const out = { needed: [], skipped: [] };
  for (const section of DEP_SECTIONS) {
    const bd = base[section] ?? {};
    const hd = head[section] ?? {};
    for (const name of new Set([...Object.keys(bd), ...Object.keys(hd)])) {
      if (bd[name] === hd[name]) continue;
      const c = classify(workspace, name, section, roles);
      if (c.needed) out.needed.push(`${name}(${c.why})`);
      else out.skipped.push(`${name}(${c.why}만)`);
    }
  }
  const others = new Set([...Object.keys(base), ...Object.keys(head)]);
  for (const k of [...DEP_SECTIONS, "scripts"]) others.delete(k);
  const changedOther = [...others].filter((k) => JSON.stringify(base[k]) !== JSON.stringify(head[k]));
  if (changedOther.length > 0) out.needed.push(`${file} 의 ${changedOther.join(", ")} 줄`);
  if (JSON.stringify(base.scripts) !== JSON.stringify(head.scripts)) out.skipped.push("package.json scripts 줄");
  return out;
}

/**
 * @param {{ files: string[], baseLock?: object|null, headLock?: object|null, packageJsons?: Record<string, {base: object|null, head: object|null}>, roles: object, labels?: string[] }} input
 * @returns {{ needed: boolean, full: boolean, reason: string }}
 */
export function e2eDecision({ files, baseLock = null, headLock = null, packageJsons = {}, roles, labels = [] }) {
  if (labels.includes("full-e2e")) return { needed: true, full: true, reason: "e2e 전체 — full-e2e 라벨" };
  if (files.length === 0) return { needed: false, full: false, reason: "e2e 건너뜀 — 바뀐 파일 없음" };
  const needed = [];
  const skipped = [];
  const sources = [];
  const quiet = new Set();
  for (const f of files) {
    if (f === "package-lock.json") {
      const r = judgeLock(baseLock, headLock, roles);
      needed.push(...r.needed);
      skipped.push(...r.skipped);
    } else if (f === "package.json" || f.endsWith("/package.json")) {
      const r = judgePackageJson(f, packageJsons[f], roles);
      needed.push(...r.needed);
      skipped.push(...r.skipped);
    } else if (isQuiet(f)) {
      quiet.add(f.startsWith(".github/") ? "워크플로" : ".agents · 문서 · 자료");
    } else sources.push(f);
  }
  if (sources.length > 0) needed.push(`앱 · 패키지 · 설정 파일 ${short(sources, 2)}`);
  if (needed.length > 0) return { needed: true, full: false, reason: `e2e 필요 — ${short([...new Set(needed)])}` };
  const notes = [...quiet, ...new Set(skipped)];
  return { needed: false, full: false, reason: `e2e 건너뜀 — 바뀐 것: ${short(notes, 6) || "없음"}` };
}
