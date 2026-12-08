// 어떤 e2e 를 돌릴까 — 바뀐 파일 · PR 대상 브랜치 · 연결표(.agents/e2e-map.json)로 고름 (작업 0244)
//   조용한 파일뿐(e2eNeeded 가 false)  → none     (e2e 없음)
//   대상 main                          → full     (전부 · 넓은 화면 + 휴대폰)
//   대상 develop(그 밖)                → selected (연결표로 고른 spec · 넓은 화면 + 휴대폰)
//     연결표 밖 화면 파일이 있으면      → full     (smoke 로 줄이지 않음 · 이유 줄에 밖 파일 · 작업 0499)
//   파일마다 "가장 긴 접두어" 하나가 이김 · apps/(web|admin)/e2e/<이름>.spec.ts 가 바뀌면 그 spec 자신
//   내용 판정(opts.decision · 작업 0425): { needed:false } → none · { full:true }(full-e2e 라벨) → 대상 상관없이 full · 결과에 reason 한 줄
//   decision 이 없으면 예전처럼 파일 종류(e2eNeeded)로 판정
//   main 대상 · 의존성과 e2e 불필요 파일뿐 · 판정이 "필요"면 결과물 비교(build-compare.mjs · 작업 0425 추가): 같으면 none · 다르거나 실패하면 full
//   import 그래프(opts.graph · 작업 0499 2단계 · import-graph.mjs): undefined → 안 씀 · null(그래프 실패) → full · { pages, specs } → selected 의 spec 은 연결표 ∪ 그래프
//     공통 파일(COMMON_FILES)이 바뀌었고 그래프가 닿은 페이지가 COMMON_PAGE_LIMIT 개 이상이면 → full (reason 에 공통 파일 이름)
//   CLI: node .agents/scripts/e2e-select.mjs → 결과를 JSON 한 줄로 (대상은 GITHUB_BASE_REF · 없으면 develop)
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { compareFromGit, shouldCompareBuilds } from "./build-compare.mjs";
import { readLabels } from "./design-pr.mjs";
import { decideFromGit, e2eNeeded } from "./e2e-needed.mjs";
import { graphSpecs } from "./import-graph.mjs";
import { ROOT, changedFiles } from "./lib.mjs";

const WIDE = "넓은 화면";
const PHONE = "휴대폰";
/** 공통 파일이 바뀌고 닿는 페이지가 이 수 이상이면 전체 (작업 0499) */
export const COMMON_PAGE_LIMIT = 3;
const COMMON_FILES = ["apps/web/src/app/globals.css", "apps/web/src/app/layout.tsx"];
const COMMON_PREFIXES = ["packages/ui/src/", "apps/web/src/shared/nav"];
const isCommon = (file) => COMMON_FILES.includes(file) || COMMON_PREFIXES.some((p) => file.startsWith(p));

const OWN_SPEC = /^apps\/(?:web|admin)\/e2e\/[^/]+\.spec\.ts$/; // 운영 · 어드민 두 앱 (작업 0312)

/** 이 파일이 가리키는 spec 목록 — 연결표 밖이면 null */
function specsFor(file, map) {
  if (OWN_SPEC.test(file)) return [file.slice(file.lastIndexOf("/") + 1)];
  let best = null;
  for (const prefix of Object.keys(map)) {
    if (prefix === "smoke" || !file.startsWith(prefix)) continue;
    if (best === null || prefix.length > best.length) best = prefix;
  }
  return best === null ? null : map[best];
}

/**
 * @param {string[]} files 저장소 루트 기준 바뀐 파일
 * @param {{ target: string, map: Record<string, string[]>, decision?: { needed: boolean, full: boolean, reason: string } }} opts
 * @returns {{ mode: "none"|"full"|"selected", specs: string[], projects: string[], warn?: string, reason?: string }}
 */
export function selectE2e(files, { target, map, decision, graph }) {
  const extra = decision ? { reason: decision.reason } : {};
  const needed = decision ? decision.needed : e2eNeeded(files);
  if (!needed) return { mode: "none", specs: [], projects: [], ...extra };
  if (target === "main" || decision?.full) return { mode: "full", specs: [], projects: [WIDE, PHONE], ...extra };
  if (graph === null) {
    return { mode: "full", specs: [], projects: [WIDE, PHONE], ...extra, reason: "import 그래프를 만들지 못해 전체 e2e 로 돎" };
  }
  const picked = new Set();
  const outside = [];
  for (const file of files) {
    if (!e2eNeeded([file])) continue; // 조용한 파일은 건너뜀
    const specs = specsFor(file, map);
    if (specs === null) outside.push(file);
    else specs.forEach((s) => picked.add(s));
  }
  if (outside.length === 0) {
    const common = files.filter((f) => e2eNeeded([f]) && isCommon(f));
    if (graph && common.length > 0 && graph.pages.length >= COMMON_PAGE_LIMIT) {
      return { mode: "full", specs: [], projects: [WIDE, PHONE], ...extra, reason: `공통 파일이 ${graph.pages.length}개 페이지에 닿아 전체 e2e 로 돎: ${common.join(", ")}` };
    }
    (graph?.specs ?? []).forEach((s) => picked.add(s));
    return { mode: "selected", specs: [...picked].sort(), projects: [WIDE, PHONE], ...extra };
  }
  return {
    mode: "full",
    specs: [],
    projects: [WIDE, PHONE],
    ...extra,
    reason: `연결표(.agents/e2e-map.json) 밖 파일이 있어 전체 e2e 로 돎: ${outside.join(", ")}`,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const map = JSON.parse(readFileSync(join(ROOT, ".agents", "e2e-map.json"), "utf8"));
  const target = process.env.GITHUB_BASE_REF || "develop";
  const files = changedFiles();
  const decision = decideFromGit();
  let graph; // main 은 늘 전체라 그래프를 쓰지 않음 · 만들지 못하면 null → 전체
  if (target !== "main") {
    try {
      graph = graphSpecs(files, { root: ROOT });
    } catch (e) {
      console.error(`import 그래프 실패: ${e instanceof Error ? e.message : e}`);
      graph = null;
    }
  }
  let result = selectE2e(files, { target, map, decision, graph });
  if (result.mode === "full") {
    const check = shouldCompareBuilds({ files, decision, labels: readLabels(process.env.GITHUB_EVENT_PATH), target });
    if (check.compare) {
      const c = compareFromGit(); // 빌드 로그는 stderr · 실패는 needed true
      result = c.needed ? { ...result, reason: c.reason } : { mode: "none", specs: [], projects: [], reason: c.reason };
    } else if (target === "main") result = { ...result, reason: `${result.reason} · ${check.reason}` };
  }
  console.log(JSON.stringify(result));
}
