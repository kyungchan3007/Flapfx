// 테스트용 — node:sqlite(메모리)를 D1 처럼 쓰는 어댑터 (작업 0607 · drizzle 이 쓰는 prepare/bind/all/raw/first/run)
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

export const TABLES = `
CREATE TABLE api_cache (key text PRIMARY KEY NOT NULL, body text NOT NULL, saved_at text NOT NULL);
CREATE TABLE github_items (number integer PRIMARY KEY NOT NULL, kind text NOT NULL, task text, name text NOT NULL, url text NOT NULL, merged_at text, synced_at text NOT NULL);
CREATE TABLE team_snapshots (key text PRIMARY KEY NOT NULL, body text NOT NULL, synced_at text NOT NULL);
CREATE TABLE task_snags (task text PRIMARY KEY NOT NULL, blocked integer DEFAULT 0 NOT NULL, failed integer DEFAULT 0 NOT NULL, since text NOT NULL, updated_at text NOT NULL);
CREATE TABLE activity_events (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, kind text NOT NULL, label text NOT NULL, file text, ok integer, task text, at text NOT NULL);
`;

const MIGRATIONS = join(__dirname, "../../drizzle/migrations");
/** 실제 마이그레이션 전부 — 저장 함수를 그대로 부를 때 (작업 0637) */
const migrate = (db: DatabaseSync) => {
  for (const f of readdirSync(MIGRATIONS).filter((n) => n.endsWith(".sql")).sort()) db.exec(readFileSync(join(MIGRATIONS, f), "utf8"));
};

export function sqliteD1(opts: { failDeleteCache?: boolean; migrations?: boolean } = {}) {
  const db = new DatabaseSync(":memory:");
  if (opts.migrations) migrate(db);
  else db.exec(TABLES);
  const sqls: string[] = [];
  const mk = (sql: string, binds: unknown[]): unknown => ({
    bind: (...a: unknown[]) => mk(sql, a),
    all: async () => ((sqls.push(sql), { success: true, results: db.prepare(sql).all(...(binds as never[])), meta: {} })),
    raw: async () => {
      sqls.push(sql);
      const s = db.prepare(sql);
      s.setReturnArrays(true);
      return s.all(...(binds as never[]));
    },
    first: async () => (sqls.push(sql), db.prepare(sql).get(...(binds as never[])) ?? null),
    run: async () => {
      sqls.push(sql);
      if (opts.failDeleteCache && /^\s*delete\s+from\s+"?api_cache/i.test(sql)) throw new Error("D1 오류");
      db.prepare(sql).run(...(binds as never[]));
      return { success: true, meta: {} };
    },
  });
  const d1 = { prepare: (sql: string) => mk(sql, []) } as unknown as D1Database;
  const keys = () => (db.prepare("select key from api_cache order by key").all() as { key: string }[]).map((r) => r.key);
  const seed = (ks: string[], savedAt = "t") => ks.forEach((k) => db.prepare("insert into api_cache (key, body, saved_at) values (?, '{}', ?)").run(k, savedAt));
  return { db, d1, sqls, keys, seed };
}

/** 지우기 시험용 키 — 작업 목록 키(앞 둘 + 쿼리)와 남아야 할 키 */
export const TASK_KEYS = ["v1|2026-12-17T05:00|/v1/tasks", "v1|2026-12-17T05:00|/tasks", "v1|2026-12-17T05:00|/v1/tasks?x=1"];
export const OTHER_KEYS = ["v1|2026-12-17|/v1/fx/USD/history?days=365", "v1|2026-12-17|/v1/signal", "v1|2026-12-17T05:00|/v1/tasks-x", "v1|2026-12-17T05:00|/v1/tasks/extra", "v1|2026-12-17T05:00|/v1/status"];
