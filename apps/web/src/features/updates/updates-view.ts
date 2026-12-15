// 업데이트 내역 — 이름 · 주소 · 꼬리표 색 · 정렬 판단 (작업 0575 · tsx 에는 판단을 두지 않음)
import { UPDATES_HREF, UPDATES_LABEL } from "@/shared/footer/updates-link";
import type { UpdateDay, UpdateKind } from "./updates";

/** 푸터 링크 이름 · 페이지 제목 · 주소 (원본은 푸터 링크 파일) */
export { UPDATES_HREF, UPDATES_LABEL };

/** 새 페이지 · 새 기능은 강조색 · 개선 · 수정은 보조 글자색 */
export function kindTone(kind: UpdateKind): "accent" | "muted" {
  return kind === "새 페이지" || kind === "새 기능" ? "accent" : "muted";
}

/** "2026-12-15" → "12월 15일" (연도 없이 · 0 을 붙이지 않음) */
export function dayLabel(date: string): string {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(date);
  return m ? `${Number(m[1])}월 ${Number(m[2])}일` : date;
}

/** 최근이 위로 · 받은 배열은 바꾸지 않음 (YYYY-MM-DD 는 글 순서가 곧 날짜 순서) */
export function sortUpdates(days: UpdateDay[]): UpdateDay[] {
  return [...days].sort((a, b) => b.date.localeCompare(a.date));
}
