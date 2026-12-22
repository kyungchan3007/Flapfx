// 작업 0632 (#917) — 운영 하루 사용량 집계 (테스트 먼저 · 구현은 cf-usage-report.ts · 순수 함수)
// 정하는 모양
//   export const LIMITS = { requests: 100_000, rowsRead: 5_000_000, rowsWritten: 100_000 }        // 계정 합계 · 하루
//   export const QUERY_LIMIT: number                                                               // 조회문의 limit
//   export function usageDates(now: Date, days?: number): string[]                                 // UTC 날짜 · 오늘 포함 · 오래된 것부터 · 기본 7
//   export function usageQuery(): string                                                           // GraphQL 문서 · 변수 $accountTag · $start · $end
//   export function missingEnv(env: Record<string, string | undefined>): string[]                  // 없는 환경 변수 이름
//   export type Metric = { total: number | null; prod: number | null; staging: number | null; ratio: number | null }   // ratio = total / 한도 (0~1) · null = 없음
//   export type Report =
//     | { ok: true; days: { date: string; requests: Metric; rowsRead: Metric; rowsWritten: Metric }[]; truncated: string[] }   // truncated = 잘린 조회 이름
//     | { ok: false; error: string }
//   export type Targets = { workers: { prod: string[]; staging: string[] }; databases: { prod: string[]; staging: string[] } }
//   export function buildReport(response: unknown, opts: Targets & { dates: string[] }): Report
//   export function formatReport(report: Report, opts?: { secrets?: string[] }): string            // 한국어 표 · 비밀값은 가림
// 응답 모양: data.viewer.accounts[0].workersInvocationsAdaptive[] { sum: { requests }, dimensions: { date, scriptName } }
//           data.viewer.accounts[0].d1AnalyticsAdaptiveGroups[]  { sum: { rowsRead, rowsWritten }, dimensions: { date, databaseId } }
import { describe, expect, it } from "vitest";
import { LIMITS, QUERY_LIMIT, buildReport, formatReport, missingEnv, usageDates, usageQuery } from "./cf-usage-report";

const PROD_DB = "eccde06e-211e-4eb0-95e5-c0c30f8ad278";
const STAGING_DB = "11111111-2222-4333-8444-555555555555";
const opts = {
  dates: ["2026-12-20", "2026-12-21"],
  workers: { prod: ["tripfx-api", "agents-auto-web", "flapfx-admin"], staging: ["tripfx-api-staging", "agents-auto-web-staging"] },
  databases: { prod: [PROD_DB], staging: [STAGING_DB] },
};
const w = (date: string, scriptName: string, requests: number) => ({ sum: { requests }, dimensions: { date, scriptName } });
const d = (date: string, databaseId: string, rowsRead: number, rowsWritten: number) => ({ sum: { rowsRead, rowsWritten }, dimensions: { date, databaseId } });
const response = (workers: unknown[], dbs: unknown[]) => ({
  data: { viewer: { accounts: [{ workersInvocationsAdaptive: workers, d1AnalyticsAdaptiveGroups: dbs }] } },
  errors: null,
});
const days = (res: unknown) => {
  const report = buildReport(res, opts);
  if (!report.ok) throw new Error(report.error);
  return report.days;
};

describe("조회", () => {
  it("계정 하루 한도", () => {
    expect(LIMITS).toEqual({ requests: 100_000, rowsRead: 5_000_000, rowsWritten: 100_000 });
  });

  it("최근 7일 (UTC 날짜 · 하루는 09:00 KST 시작)", () => {
    // 2026-12-22 08:00 KST = 2026-12-21 23:00 UTC
    expect(usageDates(new Date("2026-12-22T08:00:00+09:00"))).toEqual(["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"]);
    expect(usageDates(new Date("2027-01-01T00:00:00Z"), 2)).toEqual(["2026-12-31", "2027-01-01"]);
  });

  it("두 자료를 계정 전체로 받음 (Worker · DB 를 거르지 않음)", () => {
    const q = usageQuery();
    for (const part of ["$accountTag", "$start", "$end", "workersInvocationsAdaptive", "scriptName", "requests", "d1AnalyticsAdaptiveGroups", "databaseId", "rowsRead", "rowsWritten"]) expect(q).toContain(part);
    expect(q).toContain(String(QUERY_LIMIT));
    expect(q).not.toMatch(/\$scriptName|\$databaseId/);
  });

  it("환경 변수가 없으면 이름만", () => {
    expect(missingEnv({})).toEqual(["CF_ANALYTICS_TOKEN", "CLOUDFLARE_ACCOUNT_ID"]);
    expect(missingEnv({ CF_ANALYTICS_TOKEN: "secret-token", CLOUDFLARE_ACCOUNT_ID: "" })).toEqual(["CLOUDFLARE_ACCOUNT_ID"]);
    expect(missingEnv({ CF_ANALYTICS_TOKEN: "secret-token", CLOUDFLARE_ACCOUNT_ID: "acc" })).toEqual([]);
  });
});

describe("날짜별 합계", () => {
  const res = response(
    [w("2026-12-20", "tripfx-api", 1000), w("2026-12-20", "tripfx-api", 500), w("2026-12-20", "agents-auto-web", 2000), w("2026-12-20", "tripfx-api-staging", 40), w("2026-12-20", "other-worker", 60), w("2026-12-21", "flapfx-admin", 7)],
    [d("2026-12-20", PROD_DB, 1_000_000, 20_000), d("2026-12-20", STAGING_DB, 250_000, 48_500), d("2026-12-21", PROD_DB, 10, 0)],
  );

  it("합계는 계정 전체 · 운영과 스테이징 몫 · 한도 비율", () => {
    const [first, second] = days(res);
    expect(first!.date).toBe("2026-12-20");
    expect(first!.requests).toEqual({ total: 3600, prod: 3500, staging: 40, ratio: 0.036 });
    expect(first!.rowsRead).toEqual({ total: 1_250_000, prod: 1_000_000, staging: 250_000, ratio: 0.25 });
    expect(first!.rowsWritten).toEqual({ total: 68_500, prod: 20_000, staging: 48_500, ratio: 0.685 });
    expect(second!.date).toBe("2026-12-21");
    expect(second!.requests.total).toBe(7);
  });

  it("받은 0 은 0 · 줄이 없는 몫은 없음(null)", () => {
    const second = days(res)[1]!;
    expect(second.rowsWritten).toEqual({ total: 0, prod: 0, staging: null, ratio: 0 });
    expect(second.requests.staging).toBeNull();
  });

  it("자료가 없는 날은 0 이 아니라 없음", () => {
    const none = { total: null, prod: null, staging: null, ratio: null };
    const result = days(response([], []));
    expect(result.map((r) => r.date)).toEqual(opts.dates);
    for (const day of result) expect([day.requests, day.rowsRead, day.rowsWritten]).toEqual([none, none, none]);
    expect(formatReport(buildReport(response([], []), opts))).toContain("없음");
  });

  it("값이 빠진 줄이 있으면 일부만 더한 합계를 내지 않음", () => {
    const first = days(response([w("2026-12-20", "tripfx-api", 5)], [d("2026-12-20", PROD_DB, 10, 1), { sum: { rowsRead: 10 }, dimensions: { date: "2026-12-20", databaseId: STAGING_DB } }]))[0]!;
    expect(first.rowsRead.total).toBe(20);
    expect(first.rowsWritten.total).toBeNull();
    expect(first.rowsWritten.ratio).toBeNull();
  });

  it("받은 줄 수가 조회 상한에 닿으면 잘렸다고 알림", () => {
    const many = Array.from({ length: QUERY_LIMIT }, () => w("2026-12-20", "tripfx-api", 1));
    const report = buildReport(response(many, []), opts);
    expect(report.ok && report.truncated).toEqual(["workersInvocationsAdaptive"]);
    expect(formatReport(report)).toContain("잘");
    const full = buildReport(response([], []), opts);
    expect(full.ok && full.truncated).toEqual([]);
  });
});

describe("오류", () => {
  it.each([
    ["errors 가 있음", { data: null, errors: [{ message: "not authorized" }] }],
    ["errors 와 일부 자료", { ...response([w("2026-12-20", "tripfx-api", 5)], []), errors: [{ message: "quota" }] }],
    ["빈 객체", {}],
    ["응답이 없음", null],
    ["계정이 없음", { data: { viewer: { accounts: [] } } }],
    ["자료 필드가 빠짐", { data: { viewer: { accounts: [{ workersInvocationsAdaptive: [] }] } } }],
  ])("%s → 0 이 아니라 오류", (_name, res) => {
    const report = buildReport(res, opts);
    expect(report.ok).toBe(false);
    expect(formatReport(report)).toMatch(/[가-힣]/);
  });

  it("오류 글에 토큰이 섞여 와도 출력에는 없음", () => {
    const report = buildReport({ errors: [{ message: "bad token secret-token" }] }, opts);
    const out = formatReport(report, { secrets: ["secret-token"] });
    expect(out).not.toContain("secret-token");
    expect(out).toContain("bad token");
  });
});
