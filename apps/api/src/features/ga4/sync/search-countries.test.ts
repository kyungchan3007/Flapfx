// 작업 0566 — 첫 화면 검색에서 고른 나라(home_search_pick · 매개변수 country): 요청 · 행 · 저장 SQL · 맞춤 측정기준이 아직 없을 때
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { collectSearchCountries, searchCountryBody, searchCountryRows, searchCountrySnapshot, searchCountrySql } from "./search-countries";

const range = { from: "2026-11-16", to: "2026-12-13" };
const api = (rows: [string, string][]) => ({
  dimensionHeaders: [{ name: "customEvent:country" }],
  metricHeaders: [{ name: "eventCount", type: "TYPE_INTEGER" }],
  rows: rows.map(([code, count]) => ({ dimensionValues: [{ value: code }], metricValues: [{ value: count }] })),
  rowCount: rows.length,
});
const NO_DIMENSION = { error: { code: 400, message: "Field customEvent:country is not a valid dimension.", status: "INVALID_ARGUMENT" } };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe("요청 모양", () => {
  it("측정기준 customEvent:country · 지표 eventCount · home_search_pick 만 · 기간은 받은 구간", () => {
    expect(searchCountryBody(range)).toMatchObject({
      dateRanges: [{ startDate: "2026-11-16", endDate: "2026-12-13" }],
      dimensions: [{ name: "customEvent:country" }],
      metrics: [{ name: "eventCount" }],
      dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { value: "home_search_pick" } } },
    });
  });
});

describe("행 · 저장할 한 장", () => {
  it("나라 코드 그대로 · 모르는 코드도 남김 · 받은 0 은 0", () => {
    expect(searchCountryRows(api([["JPN", "12"], ["XYZ", "1"], ["VNM", "0"]]))).toEqual([{ code: "JPN", count: 12 }, { code: "XYZ", count: 1 }, { code: "VNM", count: 0 }]);
  });

  it("횟수가 숫자가 아니거나 코드가 없는 행(빈 글 · (not set))은 버림 · 모양이 다르면 빈 배열", () => {
    expect(searchCountryRows(api([["JPN", "abc"], ["VNM", "-1"], ["", "3"], ["(not set)", "9"], ["THA", "2"]]))).toEqual([{ code: "THA", count: 2 }]);
    for (const g of [null, undefined, "x", 42, [], {}, { rows: "x" }, NO_DIMENSION]) expect(searchCountryRows(g)).toEqual([]);
  });

  it("코드는 외부 데이터 — 제어 문자 제거 · 200자까지", () => {
    const [row] = searchCountryRows(api([[`J\nP${"x".repeat(300)}`, "1"]]));
    expect(row.code).toHaveLength(200);
    expect(row.code.startsWith("J P")).toBe(true);
  });

  it("횟수 많은 순(같으면 코드 글자순)", () => {
    const s = searchCountrySnapshot([{ code: "VNM", count: 2 }, { code: "THA", count: 5 }, { code: "JPN", count: 5 }], range);
    expect(s).toEqual({ ...range, countries: [{ code: "JPN", count: 5 }, { code: "THA", count: 5 }, { code: "VNM", count: 2 }] });
  });

  it("키 ga4-search-countries 를 덮어씀 · 작은따옴표 이스케이프 · null 이면 줄을 쓰지 않음(지난 값을 지우지 않음)", () => {
    const sql = searchCountrySql({ ...range, countries: [{ code: "J'P", count: 1 }] }, "2026-12-14T00:00:00.000Z");
    expect(sql).toContain("INSERT OR REPLACE INTO team_snapshots (key, body, synced_at) VALUES ('ga4-search-countries', '");
    expect(sql).toContain("J''P");
    expect(searchCountrySql(null, "2026-12-14T00:00:00.000Z")).toBe("");
  });
});

describe("수집 — 맞춤 측정기준이 아직 없어도 나머지는 계속", () => {
  it("받으면 한 장 · 경고 없음 · 만든 요청 그대로 보냄", async () => {
    const send = vi.fn(async () => reply(200, api([["JPN", "3"]])));
    const warn = vi.fn();
    expect(await collectSearchCountries(send, range, warn)).toEqual({ ...range, countries: [{ code: "JPN", count: 3 }] });
    expect(send).toHaveBeenCalledWith(searchCountryBody(range));
    expect(warn).not.toHaveBeenCalled();
  });

  it("GA4 오류(측정기준 없음) · 통신 실패 · 깨진 응답이면 던지지 않고 null · 경고 한 줄", async () => {
    const sends = [async () => reply(400, NO_DIMENSION), async () => Promise.reject(new Error("timeout")), async () => new Response("<html>", { status: 200 })];
    for (const send of sends) {
      const warn = vi.fn();
      await expect(collectSearchCountries(send, range, warn)).resolves.toBeNull();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0].trim()).not.toContain("\n");
    }
  });

  it("정상 응답의 0건은 빈 목록을 저장 — 지난 값을 비움 (GA4 는 0건이면 rows 를 빼고 보냄)", async () => {
    for (const body of [{ ...api([]), rows: undefined, rowCount: undefined }, api([]), api([["(not set)", "4"]])]) {
      const warn = vi.fn();
      const data = await collectSearchCountries(async () => reply(200, body), range, warn);
      expect(data).toEqual({ ...range, countries: [] });
      expect(warn).not.toHaveBeenCalled();
      expect(searchCountrySql(data, "2026-12-14T00:00:00.000Z")).toContain('"countries":[]');
    }
  });

  it("JSON 이어도 모양이 다른 200 은 0건이 아님 — null · 경고 한 줄 · SQL 없음(지난 값 보존)", async () => {
    const ok = api([["JPN", "1"]]);
    const bodies = [{}, [], null, NO_DIMENSION, { rows: [] }, { ...ok, dimensionHeaders: undefined }, { ...ok, metricHeaders: undefined }, { ...ok, dimensionHeaders: [{ name: "country" }] }, { ...ok, rows: "x" }, { ...ok, rows: [null] }, { ...ok, rows: ["x"] }, { ...ok, rows: [{}] }, { ...ok, rows: [{ dimensionValues: [{ value: "JPN" }] }] }];
    for (const body of bodies) {
      const warn = vi.fn();
      const data = await collectSearchCountries(async () => reply(200, body), range, warn);
      expect(data, JSON.stringify(body)).toBeNull();
      expect(warn, JSON.stringify(body)).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0], JSON.stringify(body)).toContain("HTTP 200");
      expect(searchCountrySql(data, "2026-12-14T00:00:00.000Z")).toBe("");
    }
  });

  it("JSON 이 아닌 200 도 null · 'HTTP 200' 경고", async () => {
    const warn = vi.fn();
    expect(await collectSearchCountries(async () => new Response("<html>", { status: 200 }), range, warn)).toBeNull();
    expect(warn.mock.calls[0][0]).toContain("HTTP 200");
  });

  it("경고는 공개 요약에 남음 — GA4 응답 본문의 message · status 글을 담지 않음", async () => {
    const body = { error: { code: 400, message: "본문에만-있는-문구 properties/000", status: "BODY_ONLY_STATUS" } };
    for (const status of [400, 403, 500, 200]) {
      const warn = vi.fn();
      await collectSearchCountries(async () => reply(status, body), range, warn);
      expect(warn, String(status)).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0], String(status)).not.toMatch(/본문에만|properties\/000|BODY_ONLY_STATUS/);
    }
  });

  it("스크립트가 이 수집과 저장 SQL 을 씀", () => {
    const script = readFileSync(fileURLToPath(new URL("../../../../scripts/ga4-sync.ts", import.meta.url).href), "utf8");
    expect(script).toContain("collectSearchCountries(");
    expect(script).toContain("searchCountrySql(");
  });
});
