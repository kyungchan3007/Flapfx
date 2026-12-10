// GA4 브라우저 오류 → 이슈 #706 날짜별 댓글 (작업 0532) — 보고 파일 · 기존 댓글 → 새로 쓸 댓글 (순수 함수)
//   scripts/ga4-sync.ts · ga4-error-comments.ts 가 설치 없이 node 로 부름 → 패키지 이름(@hav/*) 가져오기 없음 · 상대 경로는 .ts 까지
//   공개 이슈: 오류 문구는 다루지 않음 · 종류 · 경로는 누구나 보낼 수 있는 값이라 알림(@) · HTML 이 되지 않게 바꿈
import { compareText } from "../../../shared/plain/guards.ts";
import { exceptionCells, summed, type ErrorDayRow, type ErrorPathRow } from "./errors.ts";
import { textOf } from "./report.ts";

export type ErrorKindRow = { day: string; kind: string; count: number };
export type MissingReason = "request" | "shape";
export type ErrorReportFile =
  | { status: "ok"; days: ErrorDayRow[]; paths: ErrorPathRow[]; kinds: ErrorKindRow[] | null }
  | { status: "missing"; reason: MissingReason };
export type DayReport = { day: string; count: number; kinds: { kind: string; count: number }[] | null; paths: { path: string; count: number }[] };

type OkFile = Extract<ErrorReportFile, { status: "ok" }>;

const TOP_PATHS = 5;
const WINDOW_DAYS = 7;
const NOT_SET = "(not set)";
const REASON_LABEL: Record<MissingReason, string> = { request: "요청 실패", shape: "응답 모양 다름" };
const HEAD = /^<!-- error-auto(-missing)? (\d{4}-\d{2}-\d{2}) -->/;

/** 종류 보고서의 exception 행 — "(not set)" 은 빈 글 */
export const errorKindRows = (apiJson: unknown): ErrorKindRow[] =>
  exceptionCells(apiJson, ["customEvent:error_kind"]).flatMap(({ c, day, count }) => {
    const kind = textOf(c["customEvent:error_kind"]);
    return kind === null ? [] : [{ day, kind: kind === NOT_SET ? "" : kind, count }];
  });

/** 쿼리 · 조각에 섞인 개인 값을 버림 */
export const cleanPath = (path: string): string => path.split(/[?#]/)[0] || "/";

/** 댓글 첫 줄의 머리 주석으로 이미 쓴 날을 읽음 */
export function reportedDates(bodies: string[]): { ok: Set<string>; missing: Set<string> } {
  const ok = new Set<string>();
  const missing = new Set<string>();
  for (const body of bodies) {
    const head = HEAD.exec(body);
    if (head?.[2]) (head[1] ? missing : ok).add(head[2]);
  }
  return { ok, missing };
}

/** 어제까지 지난 며칠 중 아직 쓰지 않은 날 · 오래된 날 먼저 */
export function datesToWrite(yesterday: string, written: Set<string>, windowDays = WINDOW_DAYS): string[] {
  const end = Date.parse(`${yesterday}T00:00:00Z`);
  const days = Array.from({ length: windowDays }, (_, i) => new Date(end - (windowDays - 1 - i) * 86400_000).toISOString().slice(0, 10));
  return days.filter((day) => !written.has(day));
}

export function dayReport(file: OkFile, day: string): DayReport {
  const onDay = <T extends { day: string }>(rows: T[]): T[] => rows.filter((r) => r.day === day);
  return {
    day,
    count: onDay(file.days).reduce((sum, r) => sum + r.count, 0),
    kinds: file.kinds && summed(onDay(file.kinds), (r) => ({ kind: r.kind })),
    paths: summed(onDay(file.paths), (r) => ({ path: cleanPath(r.path) }))
      .sort((a, b) => b.count - a.count || compareText(a.path, b.path))
      .slice(0, TOP_PATHS),
  };
}

const publicText = (text: string): string => text.replaceAll("@", "＠").replaceAll("<", "‹");
const heading = (head: string, day: string): string[] => [`<!-- ${head} ${day} -->`, `## ${day} 브라우저 오류`, ""];

function kindLine(kinds: DayReport["kinds"]): string {
  if (kinds === null) return "- 종류 자료를 받지 못함";
  if (!kinds.some((k) => k.kind)) return "- 종류 값이 비어 있음 (맞춤 측정기준 미등록일 수 있음)";
  return `- 종류: ${kinds.map((k) => `${publicText(k.kind) || "종류 없음"} ${k.count}건`).join(" · ")}`;
}

export function errorComment({ day, count, kinds, paths }: DayReport): string {
  if (count === 0) return [...heading("error-auto", day), "- 오류 없음"].join("\n");
  return [
    ...heading("error-auto", day),
    `- 오류 ${count}건`,
    kindLine(kinds),
    ...(paths.length ? ["- 많이 난 경로", ...paths.map((p) => `  - ${publicText(p.path)} ${p.count}건`)] : []),
    '- 오류 문구는 어드민 유입 화면 "오류" 탭에서 봅니다',
  ].join("\n");
}

export const missingComment = (day: string, reason: MissingReason): string =>
  [...heading("error-auto-missing", day), `- GA4 오류 자료를 받지 못함 (${REASON_LABEL[reason]})`].join("\n");

/** 못 받음은 어제 하루만 · 받았으면 지난 7일의 정상 댓글이 없는 날을 모두 · 보고 파일이 없으면 요청 실패 */
export function plannedComments(file: ErrorReportFile | null, yesterday: string, bodies: string[]): { day: string; body: string }[] {
  const written = reportedDates(bodies);
  if (file?.status !== "ok") {
    if (written.ok.has(yesterday) || written.missing.has(yesterday)) return [];
    return [{ day: yesterday, body: missingComment(yesterday, file?.reason ?? "request") }];
  }
  return datesToWrite(yesterday, written.ok).map((day) => ({ day, body: errorComment(dayReport(file, day)) }));
}
