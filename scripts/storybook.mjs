// 스토리북 실행 (작업 0455) — storybook/ 은 워크스페이스 밖이라 따로 설치 · npm run storybook:ui
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../storybook", import.meta.url));
const layer = process.argv[2] ?? "ui";

if (!existsSync(`${dir}/node_modules`)) {
  console.error("storybook/ 설치가 없습니다: npm --prefix storybook ci 를 먼저 실행하세요.");
  process.exit(1);
}
const r = spawnSync("npm", ["--prefix", dir, "run", layer], { cwd: dir, stdio: "inherit" });
process.exit(r.status ?? 1);
