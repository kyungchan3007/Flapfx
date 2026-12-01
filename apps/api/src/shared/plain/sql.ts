// SQL 글 만들기 — GitHub Actions 스크립트가 표준 출력으로 내는 SQL (wrangler d1 execute 로 넣음)
//   의존 없음: node --experimental-strip-types 로 바로 도는 스크립트가 가져옴 (패키지 이름 가져오기 금지 · 상대 경로는 .ts 까지)
//   값은 외부 데이터일 수 있음 — 작은따옴표를 두 번 써서 이스케이프

/** 글 → '글' (작은따옴표 이스케이프) */
export const sqlText = (v: string): string => `'${v.replace(/'/g, "''")}'`;

/** 글 · 숫자(소수점 버림) · null → SQL 값 */
export const sqlValue = (v: string | number | null): string => (v === null ? "NULL" : typeof v === "number" ? String(Math.trunc(v)) : sqlText(v));

/** team_snapshots 한 줄 쓰기 — REPLACE: 덮어씀 · IGNORE: 이미 있으면 그대로 */
export const snapshotRowSql = (verb: "REPLACE" | "IGNORE", key: string, value: unknown, syncedAt: string): string =>
  `INSERT OR ${verb} INTO team_snapshots (key, body, synced_at) VALUES (${sqlText(key)}, ${sqlText(JSON.stringify(value))}, ${sqlText(syncedAt)});`;
