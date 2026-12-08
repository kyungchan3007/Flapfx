// 스토리북 실행 (작업 0455) — storybook/ 은 워크스페이스 밖이라 따로 설치
//   npm run storybook:ui | storybook:web | storybook:admin   화면 띄우기
//   npm run storybook:test [-- --related] [ui web admin]     --related: 바뀐 파일과 이어진 스토리만 (PR 게이트)
//                                                            스토리 렌더 · play · 접근성 (크롬 하나 · 게이트와 같은 실행 · 층마다 한 번 · 작업 0513)
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../storybook", import.meta.url));
const [command = "ui", ...rest] = process.argv.slice(2);

if (!existsSync(`${dir}/node_modules`)) {
  console.error("storybook/ 설치가 없습니다: cd storybook && npm ci 를 먼저 실행하세요.");
  process.exit(1);
}

const run = (args, env = {}) => spawnSync("npm", args, { cwd: dir, stdio: "inherit", env: { ...process.env, ...env } }).status ?? 1;

if (command !== "test") process.exit(run(["run", command]));

// 설치 안내가 먼저 나오게, 층 표는 여기서 읽음
const { LAYERS, relatedFiles } = await import("../.agents/scripts/storybook-select.mjs");
const names = rest.filter((a) => a !== "--related");
const layers = names.length ? names : LAYERS;
const unknown = layers.filter((l) => !LAYERS.includes(l));
if (unknown.length) {
  console.error(`모르는 층: ${unknown.join(" ")} (${LAYERS.join(" · ")})`);
  process.exit(1);
}
// 바뀐 파일을 읽지 못하면 층 전체
let changed = [];
if (rest.includes("--related")) {
  try {
    changed = (await import("../.agents/scripts/lib.mjs")).changedFiles();
  } catch (e) {
    console.log(`바뀐 파일을 읽지 못해 층 전체를 돕니다: ${e.message}`);
  }
}
const root = fileURLToPath(new URL("..", import.meta.url));
const start = Date.now();
const failed = [];
for (const layer of layers) {
  // 폭은 스토리가 정함 (globals: at · custom) · 정하지 않은 스토리는 층 preview 의 기본 폭 하나
  const files = relatedFiles(layer, changed, (f) => existsSync(`${root}${f}`));
  console.log(`\n── 부품 검증: ${layer} · ${files ? `바뀐 파일 ${files.length}개와 이어진 스토리` : "전체"}`);
  const args = files
    ? ["exec", "--", "vitest", "related", ...files.map((f) => `${root}${f}`), "--run", "--passWithNoTests", "--project", layer]
    : ["run", "test", "--", "--project", layer];
  if (run(args) !== 0) failed.push(layer);
}
console.log(`\n부품 검증 ${Math.round((Date.now() - start) / 1000)}초 · ${failed.length ? `실패: ${failed.join(" · ")}` : "모두 통과"}`);
process.exit(failed.length ? 1 : 0);
