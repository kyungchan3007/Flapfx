// 변경 기록 제목을 한국어로 (작업 0313) — `changeset version` 이 쓰는 "### Minor Changes" 같은 제목을 바꿈
//   npm run release:version 이 changeset version 뒤에 부름 · 운영 사이트(apps/web)와 공통 UI(packages/ui · 작업 0475)
import { readFileSync, writeFileSync } from "node:fs";

const FILES = ["apps/web/CHANGELOG.md", "packages/ui/CHANGELOG.md"];
const TITLES = { "### Major Changes": "### 크게 바뀜", "### Minor Changes": "### 기능", "### Patch Changes": "### 수정" };

for (const path of FILES) {
  const file = new URL(`../${path}`, import.meta.url);
  let text = readFileSync(file, "utf8");
  for (const [en, ko] of Object.entries(TITLES)) text = text.split(en).join(ko);
  writeFileSync(file, text);
  console.log(`변경 기록 제목을 한국어로 바꿈 — ${path}`);
}
