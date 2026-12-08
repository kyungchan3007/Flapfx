// 부품 검증 대상 고르기 (작업 0455 · #550) — 바뀐 파일 → 스토리북 층(ui · web · admin) · 게이트(checks.sh)가 부름
//   packages/ui/ → ui · apps/web/src/{shared,features,app}/ → web · apps/admin/src/shared/ui/ → admin · storybook/<층>/ → 그 층
//   테마로 불러오는 앱 파일(전역 스타일 · Pretendard) → 그것을 쓰는 층
//   storybook/ 의 그 밖(설치 · 공용 설정) → 셋 다 · 문서(*.md)는 빼고 · 해당 없으면 빈 목록
//   node .agents/scripts/storybook-select.mjs → develop 대상 PR 에서 고른 층을 공백으로 한 줄 (그 밖 · 해당 없음은 빈 줄)
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { changedFiles } from "./lib.mjs";

export const LAYERS = ["ui", "web", "admin"];
/** 층별 검사 폭(px) · #550 표 · web 의 270 · 390 은 작업 0508 */
export const WIDTHS = { ui: [320, 375, 768, 1280], web: [270, 320, 375, 390, 768, 1280], admin: [375, 1280] };

const OWNED = [
  ["ui", "packages/ui/"],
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

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(needsStoryCheck(process.env) ? selectLayers(changedFiles()).join(" ") : "");
