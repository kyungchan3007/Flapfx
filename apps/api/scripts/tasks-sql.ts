// GitHub Actions 가 부름: `gh api --paginate` 출력(JSON 배열 여러 개 · 한 줄씩) → D1 에 넣을 SQL
//   node --experimental-strip-types apps/api/scripts/tasks-sql.ts < .tmp/items.json > .tmp/tasks.sql
import { readFileSync } from "node:fs";
import { toRows, toSql } from "../src/features/tasks/sync/items.ts";
import { clearApiCacheForSql } from "../src/db/cache.ts";
import { TASKS_CACHE_PATHS } from "../src/features/tasks/cache-paths.ts";
import { SNAPSHOT_KEYS } from "../src/db/snapshot-keys.ts";
import { parseJsonStream as parseItems, snapshotSql } from "../src/features/tasks/sync/team-snapshot.ts";

const rows = toRows(parseItems(readFileSync(0, "utf8")));
process.stderr.write(`이슈 ${rows.filter((r) => r.kind === "issue").length}개 · 머지된 PR ${rows.filter((r) => r.kind === "pr").length}개\n`);
const now = new Date().toISOString();
process.stdout.write(toSql(rows, now) + snapshotSql([{ key: SNAPSHOT_KEYS.lastSync, value: now }], now) + clearApiCacheForSql(TASKS_CACHE_PATHS)); // 마지막으로 받은 시각 한 줄 (실행마다 1행 · 작업 0500)
