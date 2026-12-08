// 어드민 /traffic "오류" 탭의 값 (작업 0520) — 순수 함수 · 그리기는 errors-body.tsx
//   받지 못함(null) · 오류 없음(날짜 빈 목록) · 문구 미등록(messages null) 을 구분
import type { ErrorReport } from "@hav/shared/ga4";
import { countText } from "@/shared/format/count-text";

const KIND_LABEL: Record<string, string> = { error: "화면 코드 오류", rejection: "처리 안 된 Promise 거부", screen: "오류 화면" };

export type ErrorsView =
  | { state: "missing" }
  | { state: "none"; period: string }
  | {
      state: "ok";
      period: string;
      days: { day: string; countText: string }[];
      messages: { kind: string; kindLabel: string; text: string; countText: string }[] | null;
      paths: { path: string; countText: string }[];
    };

export function errorsView(errors: ErrorReport | null): ErrorsView {
  if (!errors) return { state: "missing" };
  const period = `${errors.from} ~ ${errors.to}`;
  if (errors.days.length === 0) return { state: "none", period };
  return {
    state: "ok",
    period,
    days: [...errors.days].sort((a, b) => b.day.localeCompare(a.day)).map((d) => ({ day: d.day, countText: countText(d.count) })),
    messages: errors.messages && errors.messages.map((m) => ({ kind: m.kind, kindLabel: KIND_LABEL[m.kind] ?? "알 수 없음", text: m.text, countText: countText(m.count) })),
    paths: errors.paths.map((p) => ({ path: p.path, countText: countText(p.count) })),
  };
}
