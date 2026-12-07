// 작업 0500 — D1 쓰기 줄이기 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 동기화가 실행 횟수만큼 표를 통째로 지우고 다시 넣어 하루 쓰기 한도(10만 행)를 넘겼음 → 바뀐 행만 쓰기
//
// 계약 (builder · 이름은 그대로, 안의 SQL 모양만 바뀜)
//   items.ts     toSql(rows, syncedAt): string
//     · 행마다 INSERT ... ON CONFLICT(number) DO UPDATE SET ... WHERE <값이 다를 때만> (NULL 도 같은 값으로 비교 · IS NOT)
//     · synced_at 은 비교에서 뺌 — 매번 바뀌어 모든 행이 "바뀜"이 되면 안 됨 · 새로 넣는 행에는 syncedAt
//     · 목록에서 사라진 number 만 DELETE (DELETE FROM github_items WHERE number NOT IN (...)) · 표 통째 DELETE · INSERT OR REPLACE 없음
//   team-snapshot.ts  snapshotSql(entries, syncedAt): string
//     · 값이 있는 key: INSERT ... ON CONFLICT(key) DO UPDATE SET body, synced_at WHERE body 가 다를 때만 (synced_at 은 비교에서 뺌) · INSERT OR REPLACE 없음
//     · 값이 null 인 key: DELETE (없으면 쓰는 행 0)
// 검증: node:sqlite(메모리 DB · D1 과 같은 SQLite 문법)에서 실제로 돌려 total_changes 로 쓴 행 수를 셈 (D1 rows_written 과 같은 뜻)
import { describe, expect, it } from "vitest";
import { type ItemRow, toRows, toSql } from "./items";
import { snapshotSql } from "./team-snapshot";

const U = "https://github.com/kyungchan3007/agents-auto-web";
const T1 = "2026-12-07T00:00:00.000Z";
const T2 = "2026-12-07T01:00:00.000Z";

type Db = { exec(sql: string): void; prepare(sql: string): { get(...a: unknown[]): Record<string, unknown> | undefined; all(...a: unknown[]): Record<string, unknown>[] } };
async function openDb(): Promise<Db | null> {
  try {
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(":memory:") as unknown as Db;
    db.exec("CREATE TABLE github_items (number integer PRIMARY KEY NOT NULL, kind text NOT NULL, task text, name text NOT NULL, url text NOT NULL, merged_at text, synced_at text NOT NULL);");
    db.exec("CREATE TABLE team_snapshots (key text PRIMARY KEY NOT NULL, body text NOT NULL, synced_at text NOT NULL);");
    return db;
  } catch {
    return null; // node:sqlite 가 없는 Node 는 건너뜀
  }
}
const written = (db: Db) => Number(db.prepare("SELECT total_changes() AS c").get()?.c);
/** SQL 을 돌리고 이번에 쓴 행 수를 돌려줌 */
function run(db: Db, sql: string): number {
  const before = written(db);
  db.exec(sql);
  return written(db) - before;
}
const rowsOf = (db: Db) => db.prepare("SELECT * FROM github_items ORDER BY number").all();

const item = (n: number, title: string, extra: Record<string, unknown> = {}) => ({ number: n, title, html_url: `${U}/issues/${n}`, author_association: "OWNER", ...extra });
const pr = (n: number, title: string, merged: string) => ({ number: n, title, html_url: `${U}/pull/${n}`, pull_request: { merged_at: merged } });
// 작업 번호 없는 제목(task null) · 이슈(merged_at null) 가 섞인 목록 — NULL 비교를 잘못하면 매번 "바뀜"이 됨
const LIST = [item(1, "[0001] 첫 이슈"), item(2, "번호 없는 이슈"), pr(3, "작업 0003: 첫 PR", "2026-12-01T00:00:00Z"), pr(4, "[0004] 둘째 PR", "2026-12-02T00:00:00Z"), item(5, "[0005] 셋째 이슈")];
const rows = (list: unknown[]): ItemRow[] => toRows(list);

describe("github_items — 바뀐 행만 쓰기", () => {
  it("처음에는 행마다 한 번씩 (5행 → 5)", async () => {
    const db = await openDb();
    if (!db) return;
    expect(run(db, toSql(rows(LIST), T1))).toBe(5);
    expect(rowsOf(db)).toHaveLength(5);
  });

  it("같은 목록을 두 번 → 두 번째는 쓰지 않음 (rows_written 0) · 행의 synced_at 도 그대로", async () => {
    const db = await openDb();
    if (!db) return;
    run(db, toSql(rows(LIST), T1));
    const before = rowsOf(db);
    expect(run(db, toSql(rows(LIST), T2))).toBe(0);
    expect(rowsOf(db)).toEqual(before);
    expect(before.every((r) => r.synced_at === T1)).toBe(true);
  });

  it("제목 하나 바뀜 → 그 행만 (1행) · 나머지는 그대로", async () => {
    const db = await openDb();
    if (!db) return;
    run(db, toSql(rows(LIST), T1));
    const before = rowsOf(db);
    const next = LIST.map((i) => (i.number === 2 ? item(2, "번호 없는 이슈 고침") : i));
    expect(run(db, toSql(rows(next), T2))).toBe(1);
    const after = rowsOf(db);
    expect(after.find((r) => r.number === 2)?.name).toBe("번호 없는 이슈 고침");
    expect(after.filter((r) => r.number !== 2)).toEqual(before.filter((r) => r.number !== 2));
  });

  it("다른 칸(작업 번호 · 종류 · 머지 시각 · 주소)이 바뀌어도 그 행만 — NULL 에서 값으로 · 값에서 NULL 로도", async () => {
    const db = await openDb();
    if (!db) return;
    run(db, toSql(rows(LIST), T1));
    // task null → "0002" (제목에 번호가 생김)
    expect(run(db, toSql(rows(LIST.map((i) => (i.number === 2 ? item(2, "[0002] 번호 없는 이슈") : i))), T2))).toBe(1);
    // 머지 시각이 바뀜
    expect(run(db, toSql(rows(LIST.map((i) => (i.number === 3 ? pr(3, "작업 0003: 첫 PR", "2026-12-03T00:00:00Z") : i)).map((i) => (i.number === 2 ? item(2, "[0002] 번호 없는 이슈") : i))), T2))).toBe(1);
  });

  it("사라진 행 → 그 행만 DELETE (1행) · 새로 생긴 행 → 그 행만 INSERT (1행) · 둘이 같이 → 2행", async () => {
    const db = await openDb();
    if (!db) return;
    run(db, toSql(rows(LIST), T1));
    expect(run(db, toSql(rows(LIST.filter((i) => i.number !== 4)), T2))).toBe(1);
    expect(rowsOf(db).map((r) => r.number)).toEqual([1, 2, 3, 5]);
    expect(run(db, toSql(rows([...LIST.filter((i) => i.number !== 4), item(6, "[0006] 새 이슈")]), T2))).toBe(1);
    const next = [...LIST.filter((i) => i.number !== 4 && i.number !== 5), item(6, "[0006] 새 이슈"), item(7, "[0007] 또 새 이슈")];
    expect(run(db, toSql(rows(next), T2))).toBe(2 /* 5 삭제 + 7 추가 */);
    expect(rowsOf(db).map((r) => r.number)).toEqual([1, 2, 3, 6, 7]);
  });

  it("새로 넣는 행의 synced_at 은 이번 동기화 시각", async () => {
    const db = await openDb();
    if (!db) return;
    run(db, toSql(rows(LIST), T1));
    run(db, toSql(rows([...LIST, item(6, "[0006] 새 이슈")]), T2));
    expect(rowsOf(db).find((r) => r.number === 6)?.synced_at).toBe(T2);
  });

  it("큰 목록(700행)도 같은 목록이면 0행 · 하나 바뀌면 1행", async () => {
    const db = await openDb();
    if (!db) return;
    const big = Array.from({ length: 700 }, (_, i) => item(i + 1, `[${String(i + 1).padStart(4, "0")}] 이슈 ${i}`));
    expect(run(db, toSql(rows(big), T1))).toBe(700);
    expect(run(db, toSql(rows(big), T2))).toBe(0);
    expect(run(db, toSql(rows(big.map((i) => (i.number === 350 ? item(350, "[0350] 바뀜") : i))), T2))).toBe(1);
  });

  it("남이 쓸 수 있는 제목: 작은따옴표 · SQL 조각이 있어도 글로만 저장 · 표가 남아 있음", async () => {
    const db = await openDb();
    if (!db) return;
    const evil = item(7, "[0007] it's'); DROP TABLE github_items; --");
    run(db, toSql(rows([evil]), T1));
    expect(rowsOf(db)[0]?.name).toBe("it's'); DROP TABLE github_items; --");
    expect(run(db, toSql(rows([evil]), T2))).toBe(0);
  });

  it("SQL 글: 표 통째 DELETE · INSERT OR REPLACE 없음 · 갱신은 WHERE 로 값이 다를 때만 · synced_at 은 비교에 없음", () => {
    const sql = toSql(rows(LIST), T1);
    expect(sql).not.toMatch(/^DELETE FROM github_items;\s*$/m);
    expect(sql).not.toMatch(/REPLACE/i);
    expect(sql).toMatch(/ON CONFLICT\s*\(number\)\s*DO UPDATE/i);
    const upd = sql.split("\n").find((l) => /DO UPDATE/i.test(l)) ?? "";
    const where = upd.slice(upd.search(/\bWHERE\b/i));
    expect(where).toMatch(/WHERE/i);
    expect(where).not.toMatch(/synced_at/i);
    expect(sql).toMatch(/DELETE FROM github_items WHERE number NOT IN/i);
  });
});

describe("team_snapshots — 값이 같으면 쓰지 않음", () => {
  const A = { key: "today-issue" as const, value: { number: 1, items: [{ done: false, head: "확인" }] } };
  const B = { key: "gate-runs" as const, value: { total: 3 } };

  it("처음에는 key 마다 한 번 (2행) · 같은 값을 두 번 → 두 번째는 0행 · synced_at 도 그대로", async () => {
    const db = await openDb();
    if (!db) return;
    expect(run(db, snapshotSql([A, B], T1))).toBe(2);
    const before = db.prepare("SELECT * FROM team_snapshots ORDER BY key").all();
    expect(run(db, snapshotSql([A, B], T2))).toBe(0);
    expect(db.prepare("SELECT * FROM team_snapshots ORDER BY key").all()).toEqual(before);
  });

  it("한 key 의 값이 바뀜 → 그 key 만 (1행) · body 와 synced_at 이 새 값", async () => {
    const db = await openDb();
    if (!db) return;
    run(db, snapshotSql([A, B], T1));
    expect(run(db, snapshotSql([A, { key: "gate-runs", value: { total: 4 } }], T2))).toBe(1);
    const gate = db.prepare("SELECT * FROM team_snapshots WHERE key = 'gate-runs'").get();
    expect(gate).toMatchObject({ body: JSON.stringify({ total: 4 }), synced_at: T2 });
    expect(db.prepare("SELECT synced_at FROM team_snapshots WHERE key = 'today-issue'").get()?.synced_at).toBe(T1);
  });

  it("값이 null → 있던 key 는 지움(1행) · 없던 key 는 0행", async () => {
    const db = await openDb();
    if (!db) return;
    run(db, snapshotSql([A, B], T1));
    expect(run(db, snapshotSql([{ key: "today-issue", value: null }], T2))).toBe(1);
    expect(run(db, snapshotSql([{ key: "today-issue", value: null }], T2))).toBe(0);
    expect(db.prepare("SELECT key FROM team_snapshots").all().map((r) => r.key)).toEqual(["gate-runs"]);
  });

  it("SQL 글: INSERT OR REPLACE 없음 · ON CONFLICT(key) 갱신은 body 가 다를 때만 · synced_at 은 비교에 없음 · 한 문장이 한 줄", () => {
    const sql = snapshotSql([A, B], T1);
    expect(sql).not.toMatch(/REPLACE/i);
    for (const line of sql.split("\n").filter(Boolean)) {
      expect(line).toMatch(/ON CONFLICT\s*\(key\)\s*DO UPDATE/i);
      const where = line.slice(line.search(/\bWHERE\b/i));
      expect(where).toMatch(/body/i);
      expect(where).not.toMatch(/synced_at/i);
    }
    expect(sql.trim().split("\n")).toHaveLength(2);
  });

  it("남이 쓸 수 있는 글: 작은따옴표 · 줄바꿈이 있어도 같은 값이면 0행", async () => {
    const db = await openDb();
    if (!db) return;
    const evil = { key: "today-issue" as const, value: { items: [{ done: false, head: "x'); DROP TABLE team_snapshots; --\n둘째 줄" }] } };
    expect(run(db, snapshotSql([evil], T1))).toBe(1);
    expect(run(db, snapshotSql([evil], T2))).toBe(0);
  });
});

// 마지막 동기화 시각 — 행의 synced_at 은 바뀐 행만 갱신되므로 "마지막 동기화"로 읽을 수 없음 (작업 0500)
//   계약: SNAPSHOT_KEYS.lastSync = "tasks-last-sync" (apps/api/src/db/snapshot-keys.ts) · team_snapshots 한 줄 · body = JSON 문자열(ISO 시각)
//   summarize() 의 syncedAt 은 이 줄이 있으면 그 값 · 없으면(옛 자료) 행 synced_at 의 가장 큰 값 · 깨졌으면 행 값
describe("마지막 동기화 시각 (읽는 쪽)", () => {
  const row = (syncedAt: string) => ({ number: 1, kind: "issue" as const, task: "0001", name: "이슈", url: `${U}/issues/1`, mergedAt: null, syncedAt });
  const snap = (body: string) => ({ key: "tasks-last-sync", body, syncedAt: T2 });

  it("전용 줄이 있으면 그 시각 (행의 synced_at 이 더 옛날이어도)", async () => {
    const { summarize } = await import("../summary");
    expect(summarize([row(T1)], [], [snap(JSON.stringify(T2))]).syncedAt).toBe(T2);
  });

  it("전용 줄이 없으면 행 synced_at 의 가장 큰 값 · 행도 없으면 null", async () => {
    const { summarize } = await import("../summary");
    expect(summarize([row(T1)], [], []).syncedAt).toBe(T1);
    expect(summarize([], [], []).syncedAt).toBeNull();
  });

  it("전용 줄이 깨졌거나 시각이 아니면 행 값 (지어내지 않음)", async () => {
    const { summarize } = await import("../summary");
    expect(summarize([row(T1)], [], [snap("{깨진")]).syncedAt).toBe(T1);
    expect(summarize([row(T1)], [], [snap(JSON.stringify("어제쯤"))]).syncedAt).toBe(T1);
  });

  it("쓰는 쪽: snapshotSql 이 이 key 도 받음 · 한 줄 · 같은 시각이면 0행 · 다른 시각이면 1행", async () => {
    const db = await openDb();
    if (!db) return;
    const e = (v: string) => [{ key: "tasks-last-sync" as never, value: v }];
    expect(run(db, snapshotSql(e(T1), T1))).toBe(1);
    expect(run(db, snapshotSql(e(T1), T2))).toBe(0);
    expect(run(db, snapshotSql(e(T2), T2))).toBe(1);
  });
});
