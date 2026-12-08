// 작업 0520 — GA4 exception 보고서 → 행 → 한 장(ga4-exceptions) → SQL · 알림 글
import { describe, expect, it } from "vitest";
import { parseErrors } from "../snapshots";
import { errorAlert, errorDayRows, errorMessageRows, errorPathRows, errorSnapshot, errorSql, isErrorReport } from "./errors";

const api = (dims: string[], rows: string[][]) => ({
  dimensionHeaders: dims.map((name) => ({ name })),
  metricHeaders: [{ name: "eventCount" }],
  rows: rows.map((r) => ({ dimensionValues: r.slice(0, -1).map((value) => ({ value })), metricValues: [{ value: r.at(-1) }] })),
});
const DAY = ["date", "eventName"];
const PATH = ["date", "eventName", "pagePath"];
const MSG = ["date", "eventName", "customEvent:error_kind", "customEvent:description"];
const range = { from: "2026-11-10", to: "2026-12-07" };
const YESTERDAY = "2026-12-07";
const snap = (days = [{ day: YESTERDAY, count: 3 }], paths = [{ day: YESTERDAY, path: "/calc", count: 3 }], messages: { day: string; kind: string; text: string; count: number }[] | null = [{ day: YESTERDAY, kind: "error", text: "boom", count: 3 }]) =>
  errorSnapshot(days, paths, messages, range, YESTERDAY);
const GARBAGE = [null, undefined, "x", 42, [], {}, { rows: "x" }, { error: { code: 400, status: "INVALID_ARGUMENT" } }];

describe("보고서 → 행", () => {
  it("exception 이벤트만 · 날짜 모양 바꿈 · 못 받은 값은 버림", () => {
    expect(errorDayRows(api(DAY, [["20261207", "exception", "3"], ["20261207", "page_view", "99"], ["x", "exception", "1"], ["20261206", "exception", ""]]))).toEqual([{ day: YESTERDAY, count: 3 }]);
    expect(errorPathRows(api(PATH, [["20261207", "exception", "/calc", "2"], ["20261207", "click", "/", "5"]]))).toEqual([{ day: YESTERDAY, path: "/calc", count: 2 }]);
  });
  it("문구 행: (not set) · 빈 문구는 버림 · 종류 (not set) 은 빈 글", () => {
    expect(errorMessageRows(api(MSG, [["20261207", "exception", "error", "boom", "2"], ["20261207", "exception", "(not set)", "old", "1"], ["20261207", "exception", "error", "(not set)", "4"], ["20261207", "exception", "error", "", "4"], ["20261207", "scroll", "error", "z", "4"]]))).toEqual([
      { day: YESTERDAY, kind: "error", text: "boom", count: 2 },
      { day: YESTERDAY, kind: "", text: "old", count: 1 },
    ]);
  });
  it("모양이 다른 응답은 빈 배열", () => {
    for (const bad of GARBAGE) for (const f of [errorDayRows, errorPathRows, errorMessageRows]) expect(f(bad)).toEqual([]);
  });
});

describe("isErrorReport — 깨진 200 응답을 0건으로 읽지 않음", () => {
  it("정상 응답 · rows 가 빠진 0건은 통과", () => {
    for (const dims of [DAY, PATH, MSG]) {
      expect(isErrorReport(api(dims, []), dims)).toBe(true);
      const zero: Record<string, unknown> = api(dims, []);
      delete zero.rows;
      expect(isErrorReport(zero, dims)).toBe(true);
    }
    expect(isErrorReport(api(DAY, [["20261207", "exception", "3"]]), DAY)).toBe(true);
  });
  it("모양이 다른 응답 · 요청한 차원 · 지표가 빠진 응답은 거름", () => {
    for (const bad of GARBAGE) expect(isErrorReport(bad, DAY), JSON.stringify(bad)).toBe(false);
    const ok = api(DAY, []);
    expect(isErrorReport(ok, PATH)).toBe(false);
    expect(isErrorReport({ ...ok, dimensionHeaders: undefined }, DAY)).toBe(false);
    expect(isErrorReport({ ...ok, metricHeaders: [] }, DAY)).toBe(false);
    expect(isErrorReport({ ...ok, metricHeaders: [{ name: "sessions" }] }, DAY)).toBe(false);
    expect(isErrorReport({ ...ok, rows: "x" }, DAY)).toBe(false);
    expect(isErrorReport({ ...ok, rows: null }, DAY)).toBe(false);
  });
  it("행 모양이 다르면 거름 · 정상 행만 있어야 통과", () => {
    const head = api(DAY, []);
    const dims = [{ value: "20261207" }, { value: "exception" }];
    const mets = [{ value: "3" }];
    const good = { dimensionValues: dims, metricValues: mets };
    const check = (...rows: unknown[]) => isErrorReport({ ...head, rows }, DAY);
    expect(check(good, good)).toBe(true);
    const bad: unknown[] = [
      {},
      null,
      "x",
      { dimensionValues: dims.slice(0, 1), metricValues: mets },
      { metricValues: mets },
      { dimensionValues: dims },
      { dimensionValues: dims, metricValues: [] },
      { dimensionValues: [dims[0], {}], metricValues: mets },
      { dimensionValues: [dims[0], { value: 7 }], metricValues: mets },
      { dimensionValues: dims, metricValues: [{ value: 3 }] },
      { dimensionValues: dims, metricValues: [null] },
    ];
    for (const row of bad) {
      expect(check(row), JSON.stringify(row)).toBe(false);
      expect(check(good, row), `정상 행 뒤 ${JSON.stringify(row)}`).toBe(false);
    }
  });
});

describe("errorSnapshot", () => {
  it("날짜는 오래된 날부터 · 문구 · 경로는 날짜를 가로질러 합쳐 많은 순", () => {
    const r = snap(
      [{ day: YESTERDAY, count: 3 }, { day: "2026-12-05", count: 4 }],
      [{ day: "2026-12-05", path: "/b", count: 4 }, { day: YESTERDAY, path: "/a", count: 2 }, { day: YESTERDAY, path: "/b", count: 1 }],
      [{ day: "2026-12-05", kind: "error", text: "old", count: 4 }, { day: YESTERDAY, kind: "error", text: "new", count: 2 }, { day: YESTERDAY, kind: "screen", text: "old", count: 1 }],
    );
    expect(r.days).toEqual([{ day: "2026-12-05", count: 4 }, { day: YESTERDAY, count: 3 }]);
    expect(r.paths).toEqual([{ path: "/b", count: 5 }, { path: "/a", count: 2 }]);
    expect(r.messages).toEqual([{ kind: "error", text: "old", count: 4 }, { kind: "error", text: "new", count: 2 }, { kind: "screen", text: "old", count: 1 }]);
    // 어제 값은 어제 행만: 기간 전체 1위(old)가 아니라 어제 1위(new)
    expect(r.yesterday).toEqual({ day: YESTERDAY, count: 3, top: "new" });
    expect([r.from, r.to]).toEqual([range.from, range.to]);
  });
  it("위 10개 · 수가 같으면 글 순", () => {
    const paths = Array.from({ length: 12 }, (_, i) => ({ day: YESTERDAY, path: `/p${String(11 - i).padStart(2, "0")}`, count: 1 }));
    const r = snap(undefined, paths);
    expect(r.paths).toHaveLength(10);
    expect(r.paths[0]?.path).toBe("/p00");
    expect(r.paths.at(-1)?.path).toBe("/p09");
  });
  it("문구 보고서 실패 → messages · 어제 문구만 null", () => {
    const r = snap(undefined, undefined, null);
    expect(r.messages).toBeNull();
    expect(r.yesterday).toEqual({ day: YESTERDAY, count: 3, top: null });
    expect(r.paths).toHaveLength(1);
  });
  it("오류 0건이면 빈 배열", () => {
    expect(snap([], [], [])).toMatchObject({ days: [], paths: [], messages: [], yesterday: { day: YESTERDAY, count: 0, top: null } });
  });
});

describe("errorSql — 값이 바뀔 때만 씀", () => {
  it("ga4-exceptions 한 장 · CHANGED 조건 · 작은따옴표 이스케이프", () => {
    const sql = errorSql(snap(undefined, undefined, [{ day: YESTERDAY, kind: "error", text: "can't", count: 3 }]), "2026-12-08T00:00:00Z");
    expect(sql).toContain("'ga4-exceptions'");
    expect(sql).toContain("can''t");
    expect(sql).toContain("WHERE team_snapshots.body IS NOT excluded.body");
    expect(sql.match(/INSERT/g)).toHaveLength(1);
  });
  it("동기화 시각이 달라도 저장하는 본문은 같음", () => {
    const body = (at: string) => errorSql(snap(), at).replace(at, "");
    expect(body("2026-12-08T00:00:00Z")).toBe(body("2026-12-09T00:00:00Z"));
  });
  it("null 이면 아무것도 쓰지 않음", () => {
    expect(errorSql(null, "2026-12-08T00:00:00Z")).toBe("");
  });
  it("저장한 모양은 읽는 쪽 검사를 통과", () => {
    expect(parseErrors(JSON.stringify(snap()))).toEqual(snap());
    expect(parseErrors("{")).toBeNull();
  });
});

describe("errorAlert", () => {
  it("어제 1건 이상이면 한 줄", () => {
    expect(errorAlert(snap())).toBe("어제(12-07) 브라우저 오류 3건 · 가장 많은 문구: boom");
  });
  it("문구가 없으면 뒤 부분 없음", () => {
    expect(errorAlert(snap(undefined, undefined, null))).toBe("어제(12-07) 브라우저 오류 3건");
  });
  it("어제 0건 · 자료 없음이면 빈 글 (지난 날 오류가 있어도)", () => {
    expect(errorAlert(snap([{ day: "2026-12-05", count: 4 }], [], []))).toBe("");
    expect(errorAlert(null)).toBe("");
  });
  it("문구는 앞 60자 · 줄바꿈 없이 한 줄", () => {
    const text = errorAlert(snap(undefined, undefined, [{ day: YESTERDAY, kind: "error", text: "y".repeat(90), count: 3 }]));
    expect(text).toContain("y".repeat(60));
    expect(text).not.toContain("y".repeat(61));
    expect(text).not.toContain("\n");
  });
});
