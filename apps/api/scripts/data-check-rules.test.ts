// 작업 0497 — 데이터 검증 코드 검사 규칙 단위 테스트 (테스트 먼저 · 구현은 data-check-rules.ts)
// 요구(prd 목표): 가장 최근 평일 환율 빠짐 · 값 0 · 빈 값 · 전날 대비 큰 변동(통화별 기준값 상수 · 기본 3%) · 예비 출처(Frankfurter)로 채운 날 표시 ·
//   항공권 가격이 며칠째 같음(3일 연속 같은 노선 · 같은 출발일) · 월 자료 최근 달 빠짐 · 주말 · 오늘 기준은 한국 시각
// 행 모양은 apps/api/src/db/schema.ts 의 열을 그대로: fx_rates(date · currency · unit · baseRate · source "koreaexim" | "frankfurter") ·
//   airfare_calendar(airport · fetchedOn · depart · returnDate · price) · indicator_points(series · period · value · source)
//   D1 을 JSON 으로 읽으면 빈 값은 null 로 옴 → baseRate · value 는 number | null
//
// 정하는 모양 (builder 는 이 그대로 구현 — apps/api/scripts/data-check-rules.ts · 순수 함수 · 입출력만):
//   export type Severity = "error" | "warn" | "info";
//   export type RuleId = "fx-missing" | "fx-zero" | "fx-empty" | "fx-jump" | "fx-fallback" | "airfare-stuck" | "monthly-missing";
//   export type Issue = { rule: RuleId; severity: Severity; subject: string; date: string | null; message: string; count?: number; detail?: Record<string, string | number> };
//     subject = 통화 코드(USD) · 공항 코드(NRT) · 시리즈(kosis-cpi:air-fare) / date = 문제가 난 날(YYYY-MM-DD · 월 자료는 기대한 달 YYYY-MM · 없으면 null)
//     message = 한국어 한 문장(사람이 읽는 글 · 이 파일은 비어 있지 않은 한국어 글자가 들어 있는지만 확인)
//   export function kstToday(now: Date): string                        // 한국 시각(UTC+9) 날짜 YYYY-MM-DD
//   export function latestWeekday(today: string): string               // 오늘이 평일이면 오늘 · 토 · 일이면 직전 금요일 (공휴일은 모름)
//   export const DEFAULT_JUMP_THRESHOLD = 0.03                          // 3%
//   export const JUMP_THRESHOLDS: Record<string, number>                // 통화별 기준값 상수(없으면 기본) — 값은 구현이 정함 · 테스트는 opts.thresholds 로 넘겨 확인
//   export function checkFx(rows: FxRow[], opts: { today: string; thresholds?: Record<string, number> }): Issue[]
//   export function checkAirfare(rows: AirfareRow[], opts?: { stuckDays?: number }): Issue[]   // 기본 3
//   export function checkMonthly(rows: IndicatorRow[], opts: { today: string; lagMonths?: number }): Issue[]   // 기본 2달 늦게 나옴
//   export function summarize(issues: Issue[]): { hasProblem: boolean; counts: Record<Severity, number> }   // error · warn 이 있으면 문제(info 는 표시만 → 텔레그램 안 보냄)
import { describe, expect, it } from "vitest";
import {
  D1_READ_LIMIT,
  D1_WRITE_LIMIT,
  DEFAULT_JUMP_THRESHOLD,
  LLM_MODEL,
  LLM_PRICE_PER_MTOK,
  type AirfareRow,
  type FxRow,
  type IndicatorRow,
  type Issue,
  checkAirfare,
  checkD1Usage,
  checkFx,
  checkMonthly,
  kstToday,
  latestUsdKrw,
  latestWeekday,
  llmCost,
  llmCostLine,
  llmText,
  summarize,
} from "./data-check-rules.ts";

const HANGUL = /[가-힣]/;
const fx = (date: string, currency: string, baseRate: number | null, extra: Partial<FxRow> = {}): FxRow => ({ date, currency, unit: 1, baseRate, source: "koreaexim", ...extra });
const rules = (issues: Issue[]) => issues.map((i) => i.rule);
const by = (issues: Issue[], rule: string) => issues.filter((i) => i.rule === rule);
/** 2026-12-07(월) 한국 날짜 기준 — 직전 영업일 2026-12-04(금) · 12-05 토 · 12-06 일 */
const TODAY_MON = "2026-12-07";
/** USD 가 11-30(월) ~ 12-04(금) 평일마다 1,400 → 12-07 에도 있는 정상 한 주 */
const normalUsd = (): FxRow[] => ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-07"].map((d) => fx(d, "USD", 1400));

describe("kstToday — 오늘 기준은 한국 시각", () => {
  it("UTC 15시 이후는 한국에서 다음 날", () => {
    expect(kstToday(new Date("2026-12-06T14:59:59Z"))).toBe("2026-12-06");
    expect(kstToday(new Date("2026-12-06T15:00:00Z"))).toBe("2026-12-07");
    expect(kstToday(new Date("2026-12-06T16:00:00Z"))).toBe("2026-12-07");
  });
  it("UTC 로는 어제여도 한국은 월요일이면 평일", () => {
    expect(kstToday(new Date("2026-12-06T23:30:00Z"))).toBe("2026-12-07"); // UTC 일요일 밤 = 한국 월요일 아침
  });
});

describe("latestWeekday — 가장 최근 평일 (공휴일은 코드가 모름)", () => {
  it("평일이면 오늘 그대로", () => {
    expect(latestWeekday("2026-12-07")).toBe("2026-12-07"); // 월
    expect(latestWeekday("2026-12-04")).toBe("2026-12-04"); // 금
  });
  it("토요일 · 일요일이면 직전 금요일", () => {
    expect(latestWeekday("2026-12-05")).toBe("2026-12-04"); // 토
    expect(latestWeekday("2026-12-06")).toBe("2026-12-04"); // 일
  });
  it("달 · 해가 바뀌어도 직전 금요일", () => {
    expect(latestWeekday("2027-01-03")).toBe("2027-01-01"); // 일 → 금(2027-01-01 은 금요일)
    expect(latestWeekday("2027-01-02")).toBe("2027-01-01"); // 토 → 금
  });
});

describe("checkFx — 정상", () => {
  it("빠짐 · 0 · 빈 값 · 큰 변동 · 예비 출처가 없으면 문제 없음", () => {
    expect(checkFx(normalUsd(), { today: TODAY_MON })).toEqual([]);
  });
  it("작은 변동(3% 이하)은 문제 아님", () => {
    const rows = [fx("2026-12-03", "USD", 1400), fx("2026-12-04", "USD", 1441), fx("2026-12-07", "USD", 1441)]; // +2.93%
    expect(checkFx(rows, { today: TODAY_MON })).toEqual([]);
  });
});

describe("checkFx — 가장 최근 평일 환율 빠짐", () => {
  it("오늘이 평일인데 오늘 행이 없으면 fx-missing(통화 · 빠진 날)", () => {
    const rows = normalUsd().filter((r) => r.date !== "2026-12-07");
    const got = by(checkFx(rows, { today: TODAY_MON }), "fx-missing");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ rule: "fx-missing", severity: "error", subject: "USD", date: "2026-12-07" });
    expect(got[0].message).toMatch(HANGUL);
  });
  it("통화마다 따로 — 한 통화만 빠지면 그 통화만", () => {
    const rows = [...normalUsd(), fx("2026-12-04", "JPY", 900), fx("2026-12-07", "JPY", 900, { unit: 100 })].filter((r) => !(r.currency === "USD" && r.date === "2026-12-07"));
    const got = by(checkFx(rows, { today: TODAY_MON }), "fx-missing");
    expect(got.map((i) => i.subject)).toEqual(["USD"]);
  });
  it("주말에는 직전 금요일 행이 있으면 빠짐이 아님 (토 · 일 행은 없어도 됨)", () => {
    const rows = normalUsd().filter((r) => r.date !== "2026-12-07");
    expect(checkFx(rows, { today: "2026-12-05" })).toEqual([]); // 토
    expect(checkFx(rows, { today: "2026-12-06" })).toEqual([]); // 일
  });
  it("주말에 금요일 행이 없으면 금요일이 빠짐", () => {
    const rows = normalUsd().filter((r) => r.date !== "2026-12-07" && r.date !== "2026-12-04");
    const got = by(checkFx(rows, { today: "2026-12-06" }), "fx-missing");
    expect(got).toHaveLength(1);
    expect(got[0].date).toBe("2026-12-04");
  });
  it("공휴일처럼 평일인데 행이 없으면 코드는 빠짐으로 잡음(공휴일 판단은 LLM 몫)", () => {
    const rows = normalUsd().filter((r) => r.date !== "2026-12-03" && r.date !== "2026-12-07");
    // 오늘(월) 행이 없음 → 빠짐 · 12-03 이 비어 있는 것은 가장 최근 평일이 아니므로 잡지 않음
    expect(by(checkFx(rows, { today: TODAY_MON }), "fx-missing").map((i) => i.date)).toEqual(["2026-12-07"]);
  });
  it("행이 하나도 없으면(빈 입력) 문제 없음 — 어떤 통화를 기대하는지 모름", () => {
    expect(checkFx([], { today: TODAY_MON })).toEqual([]);
  });
});

describe("checkFx — 값 0 · 빈 값", () => {
  it("baseRate 0 → fx-zero(통화 · 날짜)", () => {
    const rows = normalUsd().map((r) => (r.date === "2026-12-02" ? { ...r, baseRate: 0 } : r));
    const got = by(checkFx(rows, { today: TODAY_MON }), "fx-zero");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ severity: "error", subject: "USD", date: "2026-12-02" });
    expect(got[0].message).toMatch(HANGUL);
  });
  it("baseRate null · NaN → fx-empty", () => {
    const rows = normalUsd().map((r) => (r.date === "2026-12-01" ? { ...r, baseRate: null } : r.date === "2026-12-03" ? { ...r, baseRate: Number.NaN } : r));
    const got = by(checkFx(rows, { today: TODAY_MON }), "fx-empty");
    expect(got.map((i) => i.date)).toEqual(["2026-12-01", "2026-12-03"]);
    expect(got.every((i) => i.severity === "error" && i.subject === "USD")).toBe(true);
  });
  it("0 · 빈 값 행은 '큰 변동' 계산에서 빼 — 0 으로 나누지 않음 · 지어낸 변동 없음", () => {
    const rows = normalUsd().map((r) => (r.date === "2026-12-02" ? { ...r, baseRate: 0 } : r.date === "2026-12-03" ? { ...r, baseRate: null } : r));
    expect(by(checkFx(rows, { today: TODAY_MON }), "fx-jump")).toEqual([]);
  });
  it("최근 평일 행이 있어도 값이 0 이면 fx-zero 이고 fx-missing 은 아님", () => {
    const rows = normalUsd().map((r) => (r.date === "2026-12-07" ? { ...r, baseRate: 0 } : r));
    const got = checkFx(rows, { today: TODAY_MON });
    expect(rules(got)).toContain("fx-zero");
    expect(rules(got)).not.toContain("fx-missing");
  });
});

describe("checkFx — 전날 대비 큰 변동 (기본 3% · 통화별 기준값)", () => {
  it("기본 기준 3% 를 넘으면 fx-jump(변동 날짜 = 나중 날 · 변동률 detail.pct)", () => {
    const rows = [fx("2026-12-03", "USD", 1400), fx("2026-12-04", "USD", 1443), fx("2026-12-07", "USD", 1443)]; // +3.07%
    const got = by(checkFx(rows, { today: TODAY_MON }), "fx-jump");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ severity: "warn", subject: "USD", date: "2026-12-04" });
    expect(got[0].detail?.pct).toBeCloseTo(3.07, 1);
    expect(got[0].message).toMatch(HANGUL);
  });
  it("내려도 같음(절댓값)", () => {
    const rows = [fx("2026-12-03", "USD", 1400), fx("2026-12-04", "USD", 1355), fx("2026-12-07", "USD", 1355)]; // -3.2%
    expect(by(checkFx(rows, { today: TODAY_MON }), "fx-jump")).toHaveLength(1);
  });
  it("기본 기준값은 3%", () => {
    expect(DEFAULT_JUMP_THRESHOLD).toBe(0.03);
  });
  it("통화별 기준값이 있으면 그 통화는 그 값으로 — 5% 기준이면 4.4% 는 괜찮음 · 다른 통화는 기본", () => {
    const rows = [
      fx("2026-12-04", "JPY", 900, { unit: 100 }), fx("2026-12-07", "JPY", 940, { unit: 100 }), // +4.4%
      fx("2026-12-04", "USD", 1400), fx("2026-12-07", "USD", 1443), // +3.07%
    ];
    const withJpy5 = checkFx(rows, { today: TODAY_MON, thresholds: { JPY: 0.05 } });
    expect(by(withJpy5, "fx-jump").map((i) => i.subject)).toEqual(["USD"]);
    const defaults = checkFx(rows, { today: TODAY_MON });
    expect(by(defaults, "fx-jump").map((i) => i.subject).sort()).toEqual(["JPY", "USD"]);
  });
  it("통화별 기준값이 더 작으면(1%) 작은 변동도 잡음", () => {
    const rows = [fx("2026-12-04", "USD", 1400), fx("2026-12-07", "USD", 1420)]; // +1.43%
    expect(by(checkFx(rows, { today: TODAY_MON, thresholds: { USD: 0.01 } }), "fx-jump")).toHaveLength(1);
    expect(by(checkFx(rows, { today: TODAY_MON }), "fx-jump")).toEqual([]);
  });
  it("고시 단위(unit)로 나눠 비교 — 단위가 100 → 1 로 바뀌어도 지어낸 변동 없음", () => {
    const rows = [fx("2026-12-04", "JPY", 900, { unit: 100 }), fx("2026-12-07", "JPY", 9.2, { unit: 1 })]; // 9.00 → 9.20 = +2.2%
    expect(by(checkFx(rows, { today: TODAY_MON }), "fx-jump")).toEqual([]);
  });
  it("주말을 건너뛴 금 → 월 변동도 비교 (직전 행과)", () => {
    const rows = [fx("2026-12-04", "USD", 1400), fx("2026-12-07", "USD", 1450)]; // +3.57%
    const got = by(checkFx(rows, { today: TODAY_MON }), "fx-jump");
    expect(got).toHaveLength(1);
    expect(got[0].date).toBe("2026-12-07");
  });
  it("정확히 기준값만큼이면(3% 이하) 잡지 않음 — 넘을 때만", () => {
    const rows = [fx("2026-12-04", "USD", 1000), fx("2026-12-07", "USD", 1030)]; // 3.0%
    expect(by(checkFx(rows, { today: TODAY_MON }), "fx-jump")).toEqual([]);
  });
  it("통화는 섞이지 않음 — 다른 통화 값과 비교하지 않음", () => {
    const rows = [fx("2026-12-04", "USD", 1400), fx("2026-12-04", "EUR", 1500), fx("2026-12-07", "USD", 1400), fx("2026-12-07", "EUR", 1500)];
    expect(checkFx(rows, { today: TODAY_MON })).toEqual([]);
  });
  it("행 순서가 섞여 들어와도 날짜순으로 비교", () => {
    const rows = [fx("2026-12-07", "USD", 1443), fx("2026-12-04", "USD", 1400)];
    expect(by(checkFx(rows, { today: TODAY_MON }), "fx-jump")).toHaveLength(1);
  });
});

describe("checkFx — 예비 출처(Frankfurter)로 채운 날 표시", () => {
  it("source 가 frankfurter 인 날마다 fx-fallback(info · 통화 · 날짜)", () => {
    const rows = normalUsd().map((r) => (r.date === "2026-12-07" || r.date === "2026-12-03" ? { ...r, source: "frankfurter" as const } : r));
    const got = by(checkFx(rows, { today: TODAY_MON }), "fx-fallback");
    expect(got.map((i) => i.date)).toEqual(["2026-12-03", "2026-12-07"]);
    expect(got.every((i) => i.severity === "info" && i.subject === "USD")).toBe(true);
    expect(got[0].message).toMatch(HANGUL);
  });
  it("예비 출처라는 것만으로 문제로 치지 않음 — summarize 가 문제 없음", () => {
    const rows = normalUsd().map((r) => ({ ...r, source: "frankfurter" as const }));
    const issues = checkFx(rows, { today: TODAY_MON });
    expect(issues.length).toBeGreaterThan(0);
    expect(summarize(issues).hasProblem).toBe(false);
  });
  it("koreaexim 이면 표시 없음", () => {
    expect(by(checkFx(normalUsd(), { today: TODAY_MON }), "fx-fallback")).toEqual([]);
  });
});

const air = (airport: string, fetchedOn: string, depart: string, price: number): AirfareRow => ({ airport, fetchedOn, depart, returnDate: depart, price });
/** 같은 노선 · 같은 출발일에 받은 날마다 가격 배열을 넣어 줌 */
const series = (airport: string, depart: string, firstFetched: string, prices: number[]): AirfareRow[] =>
  prices.map((p, i) => {
    const d = new Date(`${firstFetched}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    return air(airport, d.toISOString().slice(0, 10), depart, p);
  });

describe("checkAirfare — 가격이 며칠째 같음 (받아 오기 멈춤 의심)", () => {
  it("같은 노선 · 같은 출발일 가격이 3일 연속 같으면 airfare-stuck(공항 · 가장 최근 받은 날 · 출발일 수)", () => {
    const rows = series("NRT", "2026-12-29", "2026-12-02", [281745, 281745, 281745]);
    const got = checkAirfare(rows);
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ rule: "airfare-stuck", severity: "warn", subject: "NRT", date: "2026-12-04", count: 1 });
    expect(got[0].message).toMatch(HANGUL);
  });
  it("가격이 하루라도 바뀌면 아님", () => {
    expect(checkAirfare(series("NRT", "2026-12-29", "2026-12-02", [281745, 281745, 290000]))).toEqual([]);
    expect(checkAirfare(series("NRT", "2026-12-29", "2026-12-02", [281745, 290000, 281745]))).toEqual([]);
  });
  it("2일 연속은 아직 아님 (기본 3일)", () => {
    expect(checkAirfare(series("NRT", "2026-12-29", "2026-12-03", [281745, 281745]))).toEqual([]);
  });
  it("가장 최근 3일만 봄 — 옛날에 같았어도 지금 바뀌었으면 아님", () => {
    const rows = series("NRT", "2026-12-29", "2026-11-28", [300000, 300000, 300000, 300000, 310000, 320000]);
    expect(checkAirfare(rows)).toEqual([]);
  });
  it("3일 연속이 아니라 받은 날이 건너뛰면(12-02 · 12-04 · 12-05) 연속이 아님", () => {
    const rows = [air("NRT", "2026-12-02", "2026-12-29", 281745), air("NRT", "2026-12-04", "2026-12-29", 281745), air("NRT", "2026-12-05", "2026-12-29", 281745)];
    expect(checkAirfare(rows)).toEqual([]);
  });
  it("출발일마다 따로 — 같은 노선에서 멈춘 출발일 수를 count 로 한 줄에 모음", () => {
    const rows = [
      ...series("NRT", "2026-12-29", "2026-12-02", [281745, 281745, 281745]),
      ...series("NRT", "2026-12-30", "2026-12-02", [300000, 300000, 300000]),
      ...series("NRT", "2026-12-31", "2026-12-02", [310000, 311000, 312000]),
    ];
    const got = checkAirfare(rows);
    expect(got).toHaveLength(1);
    expect(got[0].count).toBe(2);
  });
  it("노선마다 따로 — 멈춘 노선만", () => {
    const rows = [
      ...series("NRT", "2026-12-29", "2026-12-02", [281745, 281745, 281745]),
      ...series("BKK", "2026-12-29", "2026-12-02", [446200, 450000, 460000]),
    ];
    expect(checkAirfare(rows).map((i) => i.subject)).toEqual(["NRT"]);
  });
  it("노선이 달라도 같은 출발일 · 같은 가격이면 섞지 않음", () => {
    const rows = [
      air("NRT", "2026-12-02", "2026-12-29", 300000), air("BKK", "2026-12-03", "2026-12-29", 300000), air("NRT", "2026-12-04", "2026-12-29", 300000),
    ];
    expect(checkAirfare(rows)).toEqual([]);
  });
  it("기준 일수를 바꿀 수 있음(4일) — 3일 연속이면 잡지 않음", () => {
    const rows = series("NRT", "2026-12-29", "2026-12-02", [281745, 281745, 281745]);
    expect(checkAirfare(rows, { stuckDays: 4 })).toEqual([]);
    expect(checkAirfare(series("NRT", "2026-12-29", "2026-12-01", [1, 1, 1, 1]), { stuckDays: 4 })).toHaveLength(1);
  });
  it("행이 없으면 문제 없음", () => {
    expect(checkAirfare([])).toEqual([]);
  });
});

const ind = (series: string, period: string, value: number | null = 1): IndicatorRow => ({ series, period, value, source: "kosis" });

describe("checkMonthly — 월 자료 최근 달 빠짐 (물가 · 항공료 지수 · 수입물가 등)", () => {
  it("오늘 기준 기대하는 최근 달(기본 2달 전)까지 있으면 문제 없음", () => {
    // 2026-12-07 → 기대 2026-10 (통계청 항공료 지수 '2024-12 ~ 2026-10' 처럼 두 달 늦게 나옴)
    const rows = [ind("kosis-cpi:air-fare", "2026-09"), ind("kosis-cpi:air-fare", "2026-10")];
    expect(checkMonthly(rows, { today: TODAY_MON })).toEqual([]);
  });
  it("최근 달이 기대보다 이르면 monthly-missing(시리즈 · 기대한 달 · 마지막으로 있는 달)", () => {
    const rows = [ind("kosis-cpi:air-fare", "2026-08"), ind("kosis-cpi:air-fare", "2026-09")];
    const got = checkMonthly(rows, { today: TODAY_MON });
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ rule: "monthly-missing", severity: "warn", subject: "kosis-cpi:air-fare", date: "2026-10" });
    expect(got[0].detail?.latest).toBe("2026-09");
    expect(got[0].message).toMatch(HANGUL);
  });
  it("lagMonths 를 바꾸면 기대하는 달이 바뀜 (1달 늦게 → 2026-11)", () => {
    const rows = [ind("ecos-import-price:krw", "2026-10")];
    expect(checkMonthly(rows, { today: TODAY_MON, lagMonths: 1 })[0]?.date).toBe("2026-11");
    expect(checkMonthly(rows, { today: TODAY_MON, lagMonths: 2 })).toEqual([]);
  });
  it("시리즈마다 따로", () => {
    const rows = [ind("kosis-cpi:air-fare", "2026-10"), ind("ecos-import-price:krw", "2026-07")];
    expect(checkMonthly(rows, { today: TODAY_MON }).map((i) => i.subject)).toEqual(["ecos-import-price:krw"]);
  });
  it("주간 자료(period 가 YYYY-MM-DD)는 월 자료 검사에서 제외", () => {
    const rows = [ind("kcs-import:USD", "2026-11-23"), ind("kcs-import:USD", "2026-11-30")];
    expect(checkMonthly(rows, { today: TODAY_MON })).toEqual([]);
  });
  it("달이 바뀌는 날짜 · 오늘 기준 한국 날짜 — 1월 초에는 기대하는 달이 전해 11월", () => {
    const rows = [ind("kosis-cpi:air-fare", "2026-10")];
    const got = checkMonthly(rows, { today: "2027-01-05" }); // 기대 2026-11
    expect(got).toHaveLength(1);
    expect(got[0].date).toBe("2026-11");
  });
  it("값이 비어 있는 달(value null)은 그 달이 있는 것으로 치지 않음", () => {
    const rows = [ind("kosis-cpi:air-fare", "2026-09"), ind("kosis-cpi:air-fare", "2026-10", null)];
    const got = checkMonthly(rows, { today: TODAY_MON });
    expect(got).toHaveLength(1);
    expect(got[0].detail?.latest).toBe("2026-09");
  });
  it("행이 없으면 문제 없음", () => {
    expect(checkMonthly([], { today: TODAY_MON })).toEqual([]);
  });
});

describe("summarize — 문제가 있을 때만 텔레그램", () => {
  const issue = (severity: Issue["severity"]): Issue => ({ rule: "fx-zero", severity, subject: "USD", date: "2026-12-07", message: "예시" });
  it("문제 없음", () => {
    expect(summarize([])).toEqual({ hasProblem: false, counts: { error: 0, warn: 0, info: 0 } });
  });
  it("info 만 있으면 문제 아님", () => {
    expect(summarize([issue("info"), issue("info")])).toEqual({ hasProblem: false, counts: { error: 0, warn: 0, info: 2 } });
  });
  it("warn · error 가 있으면 문제 + 개수", () => {
    expect(summarize([issue("warn"), issue("error"), issue("info")])).toEqual({ hasProblem: true, counts: { error: 1, warn: 1, info: 1 } });
    expect(summarize([issue("warn")]).hasProblem).toBe(true);
  });
});

describe("비밀값 · 지어내기 금지", () => {
  it("결과 문장에 키 · 토큰처럼 보이는 글이 없음 (입력에 없는 값을 쓰지 않음)", () => {
    const rows = [fx("2026-12-04", "USD", 1400), fx("2026-12-07", "USD", 0)];
    const text = JSON.stringify(checkFx(rows, { today: TODAY_MON }));
    expect(text).not.toMatch(/sk-|ANTHROPIC|Bearer|token/i);
  });
  it("입력 행을 바꾸지 않음(순수 함수)", () => {
    const rows = [fx("2026-12-07", "USD", 1443), fx("2026-12-04", "USD", 1400)];
    const copy = structuredClone(rows);
    checkFx(rows, { today: TODAY_MON });
    expect(rows).toEqual(copy);
  });
});

// 작업 0519 보탬 2 — D1 하루 사용량: 한도 대비 % · 70% 넘으면 warn · 못 받은 값은 지어내지 않고 info 한 줄
describe("checkD1Usage", () => {
  const info = (reads: unknown, writes: unknown) => ({ rows_read_24h: reads, rows_written_24h: writes });
  const query = (query: string, totalRowsRead: number) => ({ query, totalRowsRead });
  const top = [query("select * from fx_rates", 32452)];
  const rules = (i: unknown, t: unknown) => checkD1Usage(i, t).issues.map((x) => `${x.severity}:${x.rule}`);

  it("한도 상수 · 읽은 행 · 쓴 행과 한도 대비 % 글", () => {
    expect([D1_READ_LIMIT, D1_WRITE_LIMIT]).toEqual([5_000_000, 100_000]);
    const r = checkD1Usage(info(111_035, 865), top);
    expect(r.lines).toEqual([
      "- 최근 24시간 읽은 행: 111,035 (하루 한도 5,000,000 의 2.2%)",
      "- 최근 24시간 쓴 행: 865 (하루 한도 100,000 의 0.9%)",
      "- 많이 읽은 쿼리 (위 5개)",
      "  - 32,452행: `select * from fx_rates`",
    ]);
    expect(r.issues).toEqual([]);
  });
  it("읽기 70% 는 아니고 넘으면 warn", () => {
    expect(rules(info(3_500_000, 0), top)).toEqual([]);
    expect(rules(info(3_500_001, 0), top)).toEqual(["warn:d1-reads-high"]);
  });
  it("쓰기 70% 는 아니고 넘으면 warn · 둘 다 넘으면 둘 다", () => {
    expect(rules(info(0, 70_000), top)).toEqual([]);
    expect(rules(info(0, 70_001), top)).toEqual(["warn:d1-writes-high"]);
    expect(rules(info(4_000_000, 80_000), top)).toEqual(["warn:d1-reads-high", "warn:d1-writes-high"]);
  });
  it("문제 항목은 hav-db · 날짜 없음 · 한국어 글", () => {
    for (const issue of checkD1Usage(info(4_000_000, 80_000), top).issues) {
      expect(issue).toMatchObject({ subject: "hav-db", date: null });
      expect(issue.message).toMatch(/[가-힣]/);
    }
  });
  it("파일이 없거나 깨짐(null) → 받지 못함 글 · info 하나", () => {
    const r = checkD1Usage(null, null);
    expect(r.lines).toEqual(["- 최근 24시간 읽은 행: 받지 못함", "- 최근 24시간 쓴 행: 받지 못함", "- 많이 읽은 쿼리: 받지 못함"]);
    expect(r.issues).toHaveLength(1);
    expect(r.issues[0]).toMatchObject({ rule: "d1-usage-missing", severity: "info", subject: "hav-db", date: null });
    expect(r.issues[0]!.message).toMatch(/^D1 사용량 받지 못함: /);
  });
  it("숫자가 아닌 값 · 배열이 아닌 목록은 0 으로 만들지 않음", () => {
    for (const broken of [info("111", 865), info(undefined, 865), {}, "x", []]) {
      expect(checkD1Usage(broken, top).lines[0]).toBe("- 최근 24시간 읽은 행: 받지 못함");
      expect(rules(broken, top)).toEqual(["info:d1-usage-missing"]);
    }
    expect(checkD1Usage(info(1, 1), { error: "x" }).lines.at(-1)).toBe("- 많이 읽은 쿼리: 받지 못함");
    expect(rules(info(1, 1), { error: "x" })).toEqual(["info:d1-usage-missing"]);
  });
  it("한쪽만 못 받아도 받은 쪽 경고는 남음", () => {
    expect(rules(info(4_000_000, null), top).sort()).toEqual(["info:d1-usage-missing", "warn:d1-reads-high"]);
  });
  it("빈 목록은 '없음' (문제 아님)", () => {
    const r = checkD1Usage(info(1, 1), []);
    expect(r.lines.at(-1)).toBe("- 많이 읽은 쿼리: 없음");
    expect(r.issues).toEqual([]);
  });
  it("쿼리 줄은 위 5개까지", () => {
    const many = Array.from({ length: 7 }, (_, i) => query(`select ${i}`, 700 - i));
    const lines = checkD1Usage(info(1, 1), many).lines.filter((l) => l.startsWith("  - "));
    expect(lines).toHaveLength(5);
    expect(lines[0]).toBe("  - 700행: `select 0`");
    expect(lines[4]).toBe("  - 696행: `select 4`");
  });
  it("쿼리 글: 공백 정리 · 작은따옴표 안 값 가림 · backtick 제거 · 앞 80자", () => {
    const line = (q: string) => checkD1Usage(info(1, 1), [query(q, 5)]).lines.at(-1)!;
    expect(line("select  *\n   from `fx_rates`")).toBe("  - 5행: `select * from fx_rates`");
    const masked = line("select * from t where a = 'secret-1' and b = 'it''s mine'");
    expect(masked).toContain("?");
    expect(masked).not.toMatch(/secret|mine/);
    expect(line("x".repeat(200))).toBe(`  - 5행: \`${"x".repeat(80)}\``);
    // 80자 경계에 걸친 따옴표 값도 새지 않음
    expect(line(`${"y".repeat(75)} 'secret-value'`)).not.toContain("secr");
  });
});

// 작업 0571 — LLM 의견 · 비용 (테스트 먼저 · 구현은 data-check-rules.ts)
// 정하는 모양:
//   LLM_MODEL = "claude-haiku-5-5" · LLM_PRICE_PER_MTOK = { input: 0.1, output: 0.5 } (달러 / 100만 토큰)
//   llmText(body): { text: string | null; stopReason: string | null }   // 글 블록(type "text")만 · 앞뒤 공백 제거 · 비면 text null
//   llmCost(usage: { input_tokens; output_tokens }, usdKrw: number | null): { usd: number; krw: number | null }   // usdKrw 없으면 krw null
//   llmCostLine(usage, usdKrw): string   // "- 비용: $0.0020 (약 2.8원) · 입력 10,000 · 출력 2,000 토큰 · claude-haiku-5-5" · 환율 없으면 괄호 없이 달러만
//   latestUsdKrw(rows: FxRow[]): number | null   // USD 중 날짜가 가장 늦은 baseRate / unit · 값 없음(null · 0)은 건너뜀 · USD 없으면 null
describe("LLM 상수", () => {
  it("모델 · 가격(입력 0.1 · 출력 0.5 달러)", () => {
    expect(LLM_MODEL).toBe("claude-haiku-5-5");
    expect(LLM_PRICE_PER_MTOK).toEqual({ input: 0.1, output: 0.5 });
  });
});

describe("llmText — 응답 본문에서 글 꺼내기", () => {
  it("글 있음: text 블록만 이어 받고 stop_reason 도 돌려줌", () => {
    const r = llmText({ content: [{ type: "thinking", thinking: "생각" }, { type: "text", text: "  이상 없음  " }], stop_reason: "end_turn" });
    expect(r).toEqual({ text: "이상 없음", stopReason: "end_turn" });
  });
  it("글 없음: thinking 만 있고 max_tokens 로 끊김 → text null · stopReason 유지", () => {
    expect(llmText({ content: [{ type: "thinking", thinking: "길게 생각" }], stop_reason: "max_tokens" })).toEqual({ text: null, stopReason: "max_tokens" });
  });
  it("글 블록이 공백뿐 · content 없음 · stop_reason 없음 → text null · stopReason null", () => {
    expect(llmText({ content: [{ type: "text", text: "   " }] }).text).toBeNull();
    expect(llmText({})).toEqual({ text: null, stopReason: null });
  });
});

describe("llmCost — 토큰 → 달러 · 원", () => {
  it("입력 100만 토큰 = 0.1달러 · 출력 100만 토큰 = 0.5달러", () => {
    expect(llmCost({ input_tokens: 1_000_000, output_tokens: 0 }, null).usd).toBeCloseTo(0.1, 10);
    expect(llmCost({ input_tokens: 0, output_tokens: 1_000_000 }, null).usd).toBeCloseTo(0.5, 10);
  });
  it("입력 10,000 · 출력 2,000 → 0.002달러 · 환율 1400 이면 2.8원", () => {
    const c = llmCost({ input_tokens: 10_000, output_tokens: 2_000 }, 1400);
    expect(c.usd).toBeCloseTo(0.002, 10);
    expect(c.krw).toBeCloseTo(2.8, 6);
  });
  it("원 환산 없음: 환율 null → krw null · 달러는 그대로", () => {
    const c = llmCost({ input_tokens: 10_000, output_tokens: 2_000 }, null);
    expect(c.krw).toBeNull();
    expect(c.usd).toBeCloseTo(0.002, 10);
  });
  it("토큰 0 → 0달러", () => {
    expect(llmCost({ input_tokens: 0, output_tokens: 0 }, 1400)).toEqual({ usd: 0, krw: 0 });
  });
});

describe("llmCostLine — 리포트 한 줄", () => {
  const usage = { input_tokens: 10_000, output_tokens: 2_000 };
  it("달러 · 원 · 입력 · 출력 토큰(천 단위 쉼표) · 모델", () => {
    expect(llmCostLine(usage, 1400)).toBe("- 비용: $0.0020 (약 2.8원) · 입력 10,000 · 출력 2,000 토큰 · claude-haiku-5-5");
  });
  it("원 환산 없음: 괄호 없이 달러만", () => {
    const line = llmCostLine(usage, null);
    expect(line).toBe("- 비용: $0.0020 · 입력 10,000 · 출력 2,000 토큰 · claude-haiku-5-5");
    expect(line).not.toContain("원");
  });
  it("한 줄(줄바꿈 없음)", () => {
    expect(llmCostLine(usage, 1400)).not.toContain("\n");
  });
});

describe("latestUsdKrw — 리포트가 읽은 환율에서 USD 최근 값", () => {
  it("USD 중 가장 늦은 날의 baseRate", () => {
    expect(latestUsdKrw([fx("2026-12-03", "USD", 1390), fx("2026-12-04", "USD", 1400), fx("2026-12-04", "JPY", 9, { unit: 100 })])).toBe(1400);
  });
  it("unit 으로 나눔", () => {
    expect(latestUsdKrw([fx("2026-12-04", "USD", 14000, { unit: 10 })])).toBe(1400);
  });
  it("최근 값이 null · 0 이면 건너뛰고 그 앞 값", () => {
    expect(latestUsdKrw([fx("2026-12-03", "USD", 1390), fx("2026-12-04", "USD", null), fx("2026-12-07", "USD", 0)])).toBe(1390);
  });
  it("USD 없음 · 빈 목록 → null", () => {
    expect(latestUsdKrw([fx("2026-12-04", "JPY", 900, { unit: 100 })])).toBeNull();
    expect(latestUsdKrw([])).toBeNull();
  });
});
