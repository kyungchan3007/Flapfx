// 작업 0526 — 0016 마이그레이션: 기존 Frankfurter 이틀치(VND · PHP · TWD) 지움 (테스트 먼저 · 파일이 없으면 FAIL 이 정상)
//   builder: apps/api/drizzle/migrations/0016_fx_ecos_cleanup.sql (보호 경로 · 새 파일 · 사용자 승인됨) + meta 기록
//   그 세 통화의 예비(frankfurter) 줄만 지움 — 공식 값 · 다른 통화 · 다른 출처는 건드리지 않음
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const FILE = join(__dirname, "../../drizzle/migrations/0016_fx_ecos_cleanup.sql");
const sql = () => readFileSync(FILE, "utf8").replace(/--.*$/gm, "").replace(/`/g, "").replace(/\s+/g, " ").trim().toLowerCase();

describe("0016_fx_ecos_cleanup.sql", () => {
  it("파일이 있음", () => {
    expect(existsSync(FILE)).toBe(true);
  });
  it("delete 한 문장 — fx_rates 에서 source = frankfurter 이고 통화가 VND · PHP · TWD 인 줄만", () => {
    const s = sql();
    expect(s).toMatch(/^delete from "?fx_rates"? where /);
    expect(s).toContain("source = 'frankfurter'");
    for (const c of ["vnd", "php", "twd"]) expect(s, c).toContain(`'${c}'`);
    expect(s).toMatch(/currency in \('vnd', 'php', 'twd'\)/);
    expect(s.match(/delete from/g)).toHaveLength(1);
  });
  it("그 밖을 건드리지 않음 — drop · update · insert · truncate 없음", () => {
    expect(sql()).not.toMatch(/\b(drop|update|insert|truncate|alter)\b/);
  });
  it("migrations/meta 에 0016 이 기록됨", () => {
    const j = readFileSync(join(__dirname, "../../drizzle/migrations/meta/_journal.json"), "utf8");
    expect(j).toContain("0016_fx_ecos_cleanup");
  });
});
