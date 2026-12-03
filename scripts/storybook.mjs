// 스토리북 실행 (작업 0455) — storybook/ 은 워크스페이스 밖이라 따로 설치
//   npm run storybook:ui | storybook:web | storybook:admin   화면 띄우기
//   npm run storybook:test [-- ui web admin]                 스토리 렌더 · play · 접근성 · 폭별 (크롬 하나 · 게이트와 같은 실행)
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

// 설치 안내가 먼저 나오게, 층 · 폭 표는 여기서 읽음
const { LAYERS, WIDTHS } = await import("../.agents/scripts/storybook-select.mjs");
const layers = rest.length ? rest : LAYERS;
const unknown = layers.filter((l) => !WIDTHS[l]);
if (unknown.length) {
  console.error(`모르는 층: ${unknown.join(" ")} (${LAYERS.join(" · ")})`);
  process.exit(1);
}
const start = Date.now();
const failed = [];
for (const layer of layers) {
  for (const width of WIDTHS[layer]) {
    console.log(`\n── 부품 검증: ${layer} · ${width}px`);
    if (run(["run", "test", "--", "--project", layer], { VITE_STORY_WIDTH: String(width) }) !== 0) failed.push(`${layer} ${width}px`);
  }
}
console.log(`\n부품 검증 ${Math.round((Date.now() - start) / 1000)}초 · ${failed.length ? `실패: ${failed.join(" · ")}` : "모두 통과"}`);
process.exit(failed.length ? 1 : 0);
