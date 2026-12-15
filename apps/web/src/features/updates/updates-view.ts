// 업데이트 내역 — 이름 · 주소 · 꼬리표 색 · 정렬 판단 (작업 0575 · tsx 에는 판단을 두지 않음)
import { UPDATES_HREF, UPDATES_LABEL } from "@/shared/footer/updates-link";
import type { UpdateDay, UpdateKind } from "./updates";

/** 푸터 링크 이름 · 페이지 제목 · 주소 (원본은 푸터 링크 파일) */
export { UPDATES_HREF, UPDATES_LABEL };

/** 새 페이지 · 새 기능은 강조색 · 개선 · 수정은 보조 글자색 */
export function kindTone(kind: UpdateKind): "accent" | "muted" {
  return kind === "새 페이지" || kind === "새 기능" ? "accent" : "muted";
}

/** "12월 15일" → 1215 (월 · 일을 숫자로 비교) */
const dayKey = (date: string): number => {
  const m = /^(\d+)월 (\d+)일$/.exec(date);
  return m ? Number(m[1]) * 100 + Number(m[2]) : 0;
};

/** 최근이 위로 · 받은 배열은 바꾸지 않음 */
export function sortUpdates(days: UpdateDay[]): UpdateDay[] {
  return [...days].sort((a, b) => dayKey(b.date) - dayKey(a.date));
}
