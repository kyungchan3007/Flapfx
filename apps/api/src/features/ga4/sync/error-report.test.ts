// 작업 0532 — GA4 오류 보고 파일 → 이슈 #706 날짜별 댓글 (있음 · 없음 · 못 받음 · 중복 방지 · 빠진 날 채움)
import { describe, expect, it } from "vitest";
import { cleanPath, datesToWrite, dayReport, errorComment, errorKindRows, missingComment, plannedComments, reportedDates, type ErrorReportFile } from "./error-report";

type OkFile = Extract<ErrorReportFile, { status: "ok" }>;

const YESTERDAY = "2026-12-09";
const WEEK = ["2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", YESTERDAY];
const TO_ADMIN = '- 오류 문구는 어드민 유입 화면 "오류" 탭에서 봅니다';

const head = (day: string) => `<!-- error-auto ${day} -->`;
const missingHead = (day: string) => `<!-- error-auto-missing ${day} -->`;
const lines = (body: string) => body.split("\n").map((l) => l.trimEnd()).filter(Boolean);
const okFile = (part: Partial<OkFile> = {}): OkFile => ({ status: "ok", days: [], paths: [], kinds: [], ...part });
const filled = okFile({
  days: [{ day: YESTERDAY, count: 5 }, { day: "2026-12-08", count: 9 }],
  paths: [{ day: YESTERDAY, path: "/calc", count: 4 }, { day: YESTERDAY, path: "/", count: 1 }, { day: "2026-12-08", path: "/other", count: 9 }],
  kinds: [{ day: YESTERDAY, kind: "화면", count: 3 }, { day: YESTERDAY, kind: "스크립트", count: 2 }, { day: "2026-12-08", kind: "화면", count: 9 }],
});

describe("errorKindRows — 종류 보고서 → 행", () => {
  const DIMS = ["date", "eventName", "customEvent:error_kind"];
  const api = (dims: string[], rows: string[][]) => ({
    dimensionHeaders: dims.map((name) => ({ name })),
    metricHeaders: [{ name: "eventCount" }],
    rows: rows.map((r) => ({ dimensionValues: r.slice(0, -1).map((value) => ({ value })), metricValues: [{ value: r.at(-1) }] })),
  });
  it("exception 행만 · (not set) 은 빈 글 · 못 받은 값은 버림", () => {
    const rows = [["20261209", "exception", "화면", "3"], ["20261209", "exception", "(not set)", "1"], ["20261209", "page_view", "화면", "99"], ["x", "exception", "화면", "1"], ["20261209", "exception", "화면", ""]];
    expect(errorKindRows(api(DIMS, rows))).toStrictEqual([{ day: YESTERDAY, kind: "화면", count: 3 }, { day: YESTERDAY, kind: "", count: 1 }]);
  });
  it("문구(description) 열이 섞여 와도 행에는 day · kind · count 만", () => {
    expect(errorKindRows(api([...DIMS, "customEvent:description"], [["20261209", "exception", "화면", "비밀 문구", "2"]]))).toStrictEqual([{ day: YESTERDAY, kind: "화면", count: 2 }]);
  });
  it("모양이 다른 응답은 빈 배열", () => {
    for (const bad of [null, undefined, "x", 42, [], {}, { rows: "x" }]) expect(errorKindRows(bad)).toEqual([]);
  });
});

describe("cleanPath", () => {
  it("? · # 뒤 제거 · 빈 값이면 /", () => {
    expect(cleanPath("/calc?email=a@b.c")).toBe("/calc");
    expect(cleanPath("/calc#token=1")).toBe("/calc");
    expect(cleanPath("/calc#a?b")).toBe("/calc");
    expect(cleanPath("/calc?a#b")).toBe("/calc");
    expect(cleanPath("/country/jp")).toBe("/country/jp");
    expect(cleanPath("")).toBe("/");
    expect(cleanPath("?q=1")).toBe("/");
  });
});

describe("reportedDates · datesToWrite — 이미 쓴 날은 건너뜀", () => {
  it("정상 머리 · 못 받음 머리를 나눠 읽음 · 머리 없는 댓글은 무시", () => {
    const r = reportedDates([`${head("2026-12-07")}\n## 제목`, `${missingHead("2026-12-08")}\r\n## 제목`, "사람이 2026-12-09 에 쓴 댓글", ""]);
    expect([...r.ok]).toEqual(["2026-12-07"]);
    expect([...r.missing]).toEqual(["2026-12-08"]);
  });
  it("어제 포함 지난 7일 · 오래된 날 먼저", () => {
    expect(datesToWrite(YESTERDAY, new Set())).toEqual(WEEK);
  });
  it("이미 쓴 날은 빼고 빠진 날만", () => {
    const written = new Set(WEEK.filter((d) => d !== "2026-12-04" && d !== YESTERDAY));
    expect(datesToWrite(YESTERDAY, written)).toEqual(["2026-12-04", YESTERDAY]);
    expect(datesToWrite(YESTERDAY, new Set(WEEK))).toEqual([]);
  });
  it("달 · 해 경계 · 기간 지정", () => {
    expect(datesToWrite("2027-01-02", new Set(), 4)).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  });
});

describe("dayReport — 그날 값만", () => {
  it("건수는 days 합 · 종류는 합쳐 많은 순 · 다른 날은 섞지 않음", () => {
    const r = dayReport(
      okFile({
        days: [{ day: YESTERDAY, count: 2 }, { day: YESTERDAY, count: 5 }, { day: "2026-12-08", count: 100 }],
        kinds: [{ day: YESTERDAY, kind: "스크립트", count: 2 }, { day: YESTERDAY, kind: "화면", count: 3 }, { day: YESTERDAY, kind: "화면", count: 2 }, { day: "2026-12-08", kind: "스크립트", count: 100 }],
      }),
      YESTERDAY,
    );
    expect([r.day, r.count]).toEqual([YESTERDAY, 7]);
    expect(r.kinds).toEqual([{ kind: "화면", count: 5 }, { kind: "스크립트", count: 2 }]);
  });
  it("경로는 ? # 를 지운 뒤 합쳐 많은 순 위 5개", () => {
    const row = (path: string, count: number) => ({ day: YESTERDAY, path, count });
    const r = dayReport(okFile({ paths: [row("/b", 6), row("/a?x=1", 4), row("/a#y", 3), row("/c", 5), row("/d", 4), row("/e", 2), row("/f", 1)] }), YESTERDAY);
    expect(r.paths).toEqual([{ path: "/a", count: 7 }, { path: "/b", count: 6 }, { path: "/c", count: 5 }, { path: "/d", count: 4 }, { path: "/e", count: 2 }]);
  });
  it("종류 자료를 못 받았으면 null 그대로", () => {
    expect(dayReport(okFile({ days: [{ day: YESTERDAY, count: 1 }], kinds: null }), YESTERDAY).kinds).toBeNull();
  });
});

describe("errorComment", () => {
  const comment = (file: OkFile) => errorComment(dayReport(file, YESTERDAY));

  it("오류 있음: 건수 · 종류별 건수 · 경로 · 문구 안내", () => {
    expect(lines(comment(filled))).toEqual([
      head(YESTERDAY),
      `## ${YESTERDAY} 브라우저 오류`,
      "- 오류 5건",
      "- 종류: 화면 3건 · 스크립트 2건",
      "- 많이 난 경로",
      "  - /calc 4건",
      "  - / 1건",
      TO_ADMIN,
    ]);
  });
  it("빈 종류 값은 종류 없음", () => {
    const file = okFile({ days: [{ day: YESTERDAY, count: 3 }], kinds: [{ day: YESTERDAY, kind: "화면", count: 2 }, { day: YESTERDAY, kind: "", count: 1 }] });
    expect(lines(comment(file))).toContain("- 종류: 화면 2건 · 종류 없음 1건");
  });
  it("오류 없음: 한 줄만", () => {
    const file = okFile({ days: [{ day: "2026-12-08", count: 9 }] });
    expect(lines(comment(file))).toEqual([head(YESTERDAY), `## ${YESTERDAY} 브라우저 오류`, "- 오류 없음"]);
  });
  it("종류 요청 실패: 그 사실을 한 줄로 · 건수는 그대로", () => {
    const body = lines(comment({ ...filled, kinds: null }));
    expect(body).toContain("- 오류 5건");
    expect(body).toContain("- 종류 자료를 받지 못함");
    expect(body.some((l) => l.startsWith("- 종류:"))).toBe(false);
  });
  it("종류 값이 모두 비었거나 그날 종류 행이 없으면: 비어 있다고 씀", () => {
    for (const kinds of [[{ day: YESTERDAY, kind: "", count: 5 }], []]) {
      const body = lines(comment({ ...filled, kinds }));
      expect(body).toContain("- 종류 값이 비어 있음 (맞춤 측정기준 미등록일 수 있음)");
      expect(body.some((l) => l.startsWith("- 종류:"))).toBe(false);
    }
  });
  it("종류 · 경로의 @ < 는 알림 · HTML 이 되지 않게 바꿈", () => {
    const body = comment({
      ...filled,
      paths: [{ day: YESTERDAY, path: "/@someone/@other/<img src=x><!--", count: 5 }],
      kinds: [{ day: YESTERDAY, kind: "@team <details><b>", count: 5 }],
    });
    expect(lines(body)).toContain("- 종류: ＠team ‹details>‹b> 5건");
    expect(lines(body)).toContain("  - /＠someone/＠other/‹img src=x>‹!-- 5건");
    // 본문에 남는 < 는 첫 줄 머리 주석 하나
    expect(body).not.toContain("@");
    expect(body.match(/</g)).toHaveLength(1);
  });
  it("공개 본문에 오류 문구 원문 · 경로의 ? # 뒤 값이 없음", () => {
    const file = {
      ...filled,
      paths: [{ day: YESTERDAY, path: "/calc?email=private-query", count: 4 }, { day: YESTERDAY, path: "/#private-hash", count: 1 }],
      messages: [{ day: YESTERDAY, kind: "화면", text: "private-message", count: 5 }],
    };
    expect(comment(file)).not.toMatch(/private-|[?]email|\/#/);
  });
});

describe("missingComment — 못 받은 값을 0 으로 만들지 않음", () => {
  it.each([["request", "요청 실패"], ["shape", "응답 모양 다름"]] as const)("%s → %s", (reason, label) => {
    const body = missingComment(YESTERDAY, reason);
    expect(lines(body)).toEqual([missingHead(YESTERDAY), `## ${YESTERDAY} 브라우저 오류`, `- GA4 오류 자료를 받지 못함 (${label})`]);
    expect(body).not.toMatch(/0건|오류 없음/);
  });
});

describe("plannedComments", () => {
  const days = (file: ErrorReportFile | null, bodies: string[]) => plannedComments(file, YESTERDAY, bodies).map((c) => c.day);
  const shape: ErrorReportFile = { status: "missing", reason: "shape" };

  it("자료를 받으면 지난 7일의 빠진 날을 오래된 날부터 · 날마다 그날 본문", () => {
    const planned = plannedComments(filled, YESTERDAY, []);
    expect(planned.map((c) => c.day)).toEqual(WEEK);
    for (const c of planned) expect(c.body).toBe(errorComment(dayReport(filled, c.day)));
    expect(lines(planned[0]!.body)).toContain("- 오류 없음");
    expect(lines(planned.at(-1)!.body)).toContain("- 오류 5건");
  });
  it("같은 날 다시 실행하면 쓸 것이 없음", () => {
    const first = plannedComments(filled, YESTERDAY, []).map((c) => c.body);
    expect(plannedComments(filled, YESTERDAY, first)).toEqual([]);
  });
  it("못 받음 댓글만 있던 날은 다음 성공 실행이 정상 댓글을 채움", () => {
    const bodies = [...WEEK.slice(0, 5).map((d) => head(d)), missingHead("2026-12-08"), head(YESTERDAY)];
    expect(days(filled, bodies)).toEqual(["2026-12-08"]);
  });
  it("못 받음은 어제 하루만 · 이유를 그대로", () => {
    expect(plannedComments(shape, YESTERDAY, [])).toEqual([{ day: YESTERDAY, body: missingComment(YESTERDAY, "shape") }]);
    expect(days(shape, [head("2026-12-08"), missingHead("2026-12-07")])).toEqual([YESTERDAY]);
  });
  it("보고 파일이 없으면(null) 요청 실패로 봄", () => {
    expect(plannedComments(null, YESTERDAY, [])).toEqual([{ day: YESTERDAY, body: missingComment(YESTERDAY, "request") }]);
  });
  it("못 받음: 어제의 정상 · 못 받음 댓글이 이미 있으면 쓰지 않음", () => {
    for (const file of [shape, null]) {
      expect(days(file, [head(YESTERDAY)])).toEqual([]);
      expect(days(file, [missingHead(YESTERDAY)])).toEqual([]);
    }
  });
});
