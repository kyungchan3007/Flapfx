// 작업 0566 — GET /ga4 가 team_snapshots 에서 읽는 키 목록에 새 키가 들어 있는지 (빠지면 저장해도 화면에 안 나옴)
import { describe, expect, it } from "vitest";
import { engagementSnapshots } from "./store";

describe("engagementSnapshots", () => {
  it("검색 나라 키까지 한 번에 읽음", async () => {
    const bound: unknown[] = [];
    const statement = { raw: async () => [], all: async () => ({ results: [] }) };
    const d1 = { prepare: () => ({ ...statement, bind: (...params: unknown[]) => (bound.push(...params), statement) }) } as unknown as D1Database;
    await engagementSnapshots(d1);
    expect(bound).toEqual(expect.arrayContaining(["ga4-page-engagement", "ga4-page-engagement-baseline", "ga4-search-countries"]));
  });
});
