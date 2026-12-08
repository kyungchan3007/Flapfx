// 두 앱(운영 apps/web · 어드민 apps/admin) e2e 를 나눠 돌림 (작업 0312)
//   node scripts/e2e.mjs [spec 이름 …] [playwright 인자 …]
//   spec 이름을 주면 그 spec 이 있는 앱에서만 · 안 주면 두 앱 모두 전체 · --grep 같은 인자는 두 앱에 그대로
//   앱의 e2e 폴더에 spec 파일이 하나도 없으면 그 앱은 건너뜀(실패 아님) — playwright 는 spec 이 없으면 "No tests found" 로 1 을 돌려줌 (작업 0512)
//   E2E_APPS=web 처럼 돌릴 앱을 고름(쉼표로 여럿) · 없으면 둘 다 — main 으로 가는 PR 은 web 만, 어드민은 admin 브랜치에서 (작업 0409)
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const ALL_APPS = ["web", "admin"];
const picked = (process.env.E2E_APPS ?? "").split(",").map((a) => a.trim()).filter(Boolean);
const unknown = picked.filter((a) => !ALL_APPS.includes(a));
if (unknown.length) {
  console.error(`E2E_APPS 에 없는 앱: ${unknown.join(", ")} (쓸 수 있는 것: ${ALL_APPS.join(", ")})`);
  process.exit(1);
}
const APPS = picked.length ? ALL_APPS.filter((a) => picked.includes(a)) : ALL_APPS;
const args = process.argv.slice(2);
if (args[0] === "--") args.shift(); // `npm run test:e2e -- -- --shard=1/4` 처럼 -- 를 겹쳐 써도 뒤의 옵션이 playwright 에 닿게 (작업 0500)
const isSpec = (a) => !a.startsWith("-") && /\.spec\.ts$/.test(a);
const specs = args.filter(isSpec);
const flags = args.filter((a) => !isSpec(a));
const hasSpec = (e2e) => existsSync(e2e) && readdirSync(e2e).some((f) => f.endsWith(".spec.ts"));

let fail = 0;
for (const app of APPS) {
  const dir = join(ROOT, "apps", app);
  const mine = specs.filter((s) => existsSync(join(dir, "e2e", basename(s)))).map((s) => basename(s));
  if (specs.length && !mine.length) continue;
  if (!hasSpec(join(dir, "e2e"))) {
    console.log(`\n▶ e2e — apps/${app} 건너뜀 (spec 없음)`);
    continue;
  }
  console.log(`\n▶ e2e — apps/${app}${mine.length ? ` (${mine.join(" ")})` : " (전체)"}`);
  const r = spawnSync("npx", ["playwright", "test", ...mine, ...flags], { cwd: dir, stdio: "inherit" });
  if (r.status !== 0) {
    // 걸러내기(--grep)로 이 앱에 돌릴 테스트가 없으면 실패가 아님 — playwright 는 "No tests found" 로 1 을 돌려줌
    fail = 1;
  }
}
process.exit(fail);
