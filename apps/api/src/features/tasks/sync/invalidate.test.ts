// 작업 0607 — 동기화 SQL 끝에 작업 목록 캐시 키만 지우는 줄 (tasks-sql · team-snapshot-sql 스크립트 출력을 node:sqlite 에서 돌려 확인)
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { OTHER_KEYS, TASK_KEYS, sqliteD1 } from "../../../db/sqlite-d1.testkit";

const api = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const script = (name: string, args: string[] = [], input = "") =>
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", `scripts/${name}`, ...args], { cwd: api, input, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });

describe("동기화 SQL 이 작업 목록 캐시만 비움", () => {
  it("tasks-sql 출력을 돌리면 작업 목록 키만 지워지고 다른 키는 남음", () => {
    const t = sqliteD1();
    t.seed([...TASK_KEYS, ...OTHER_KEYS]);
    t.db.exec(script("tasks-sql.ts", [], "[]"));
    expect(t.keys()).toEqual([...OTHER_KEYS].sort());
  });

  it("team-snapshot-sql 출력을 돌리면 작업 목록 키만 지워지고 다른 키는 남음", () => {
    const t = sqliteD1();
    t.seed([...TASK_KEYS, ...OTHER_KEYS]);
    t.db.exec(script("team-snapshot-sql.ts"));
    expect(t.keys()).toEqual([...OTHER_KEYS].sort());
  });

  it("지우는 줄은 출력 끝 (자료를 넣은 뒤)", () => {
    for (const [name, input] of [["tasks-sql.ts", "[]"], ["team-snapshot-sql.ts", ""]] as const) {
      const last = script(name, [], input).trim().split("\n").pop() ?? "";
      expect(last, name).toMatch(/^delete from api_cache where /i);
    }
  });
});
