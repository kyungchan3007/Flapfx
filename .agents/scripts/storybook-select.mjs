// 부품 검증 대상 고르기 (작업 0455 · #550) — 바뀐 파일 → 스토리북 층(ui · web · admin) · 게이트(checks.sh)가 부름
//   공용 패키지는 쓰는 층까지: packages/ui/ · packages/shared/ → 셋 다 (edge · config 는 스토리가 불러오지 않음 · 작업 0513)
//   apps/web/src/{shared,features,app}/ → web · apps/admin/src/shared/ui/ → admin · storybook/<층>/ → 그 층
//   테마로 불러오는 앱 파일(전역 스타일 · Pretendard) → 그것을 쓰는 층
//   storybook/ 의 그 밖(설치 · 공용 설정) → 셋 다 · 문서(*.md)는 빼고 · 해당 없으면 빈 목록
//   PR 에서는 고른 층 안에서도 바뀐 파일과 import 로 이어진 스토리만 (relatedFiles · 작업 0513)
//   node .agents/scripts/storybook-select.mjs → develop 대상 PR 에서 고른 층을 공백으로 한 줄 (그 밖 · 해당 없음은 빈 줄)
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { changedFiles } from "./lib.mjs";

export const LAYERS = ["ui", "web", "admin"];

const OWNED = [
  // 공용 패키지 — 층 안에서는 relatedFiles 가 이어진 스토리로 좁힘
  ...["packages/ui/", "packages/shared/"].flatMap((prefix) => LAYERS.map((layer) => [layer, prefix])),
  ["web", "apps/web/src/shared/"],
  ["web", "apps/web/src/features/"],
  ["web", "apps/web/src/app/"],
  ["admin", "apps/admin/src/shared/ui/"],
  // 스토리북이 테마로 불러오는 파일 (storybook/<층>/.storybook 의 import · staticDirs 가 늘면 여기도)
  ["web", "apps/web/src/app/globals.css"],
  ["web", "apps/web/src/app/pretendard.css"],
  ["web", "apps/web/public/fonts/"],
  ["ui", "apps/web/src/app/pretendard.css"],
  ["ui", "apps/web/public/fonts/"],
  ["admin", "apps/admin/src/app/globals.css"],
];

/** 게이트에서 부품 검증을 하는 때 — develop 대상 PR 만 (main 에는 storybook/ 이 없음) */
export const needsStoryCheck = (env) => env.GITHUB_BASE_REF === "develop";

/** @param {string[]} files 저장소 루트 기준 바뀐 파일 @returns {string[]} LAYERS 순서 */
export function selectLayers(files) {
  const picked = new Set();
  for (const f of files) {
    if (f.endsWith(".md")) continue;
    for (const [layer, prefix] of OWNED) if (f.startsWith(prefix)) picked.add(layer);
    if (!f.startsWith("storybook/")) continue;
    const layer = LAYERS.find((l) => f.startsWith(`storybook/${l}/`));
    for (const l of layer ? [layer] : LAYERS) picked.add(l);
  }
  return LAYERS.filter((l) => picked.has(l));
}

/** 층 전체를 도는 파일 — import 연결만으로는 영향 범위를 알 수 없는 것 (작업 0513 · 넓히는 목록은 여기 한곳) */
const WIDEN = [
  /^storybook\/(?!(ui|web|admin)\/stories\/)/, // 설치 · 공용 설정 · .storybook(preview · main) · mocks
  /^storybook\/(ui|web|admin)\/stories\/_/, // 스토리 공용 (_play · _fixtures)
  /\.css$/, // 전역 스타일 · 토큰 · @import 로만 이어진 css
  /^apps\/web\/public\/fonts\//,
  /^packages\/[^/]+\/package\.json$/, // exports 가 바뀌면 연결이 달라짐
];

/**
 * 한 층에서 연결 스토리를 찾을 파일 · null 이면 층 전체
 * @param {string} layer @param {string[]} files 저장소 루트 기준 바뀐 파일 @param {(f: string) => boolean} exists
 */
export function relatedFiles(layer, files, exists) {
  const code = files.filter((f) => !f.endsWith(".md"));
  // 지운 파일은 import 연결에 남지 않아 층 전체
  const widen = code.some((f) => selectLayers([f]).includes(layer) && (!exists(f) || WIDEN.some((re) => re.test(f))));
  const present = code.filter(exists);
  return widen || present.length === 0 ? null : present;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(needsStoryCheck(process.env) ? selectLayers(changedFiles()).join(" ") : "");
