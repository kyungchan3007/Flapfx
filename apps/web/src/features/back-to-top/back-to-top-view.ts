// "맨 위로" 버튼의 보임 판정 · 아래 여백 계산 (작업 0495) — 순수 함수 (React · DOM 없음)
export const BACK_TO_TOP_RATIO = 0.5; // 화면 높이의 몇 배 내려가면 보이는가 (한 화면 반쯤)
export const BACK_TO_TOP_GAP = 16; // 띠 위(띠가 없으면 바닥) 간격 px

/** 보임 여부 — 반 화면 이상 내려갔고 열린 창이 없을 때 · 숫자가 아니거나 음수(iOS 끌어당김)면 숨음 */
export function backToTopVisible(scrollY: number, viewportH: number, overlayOpen: boolean): boolean {
  if (overlayOpen) return false;
  if (!Number.isFinite(scrollY) || !Number.isFinite(viewportH)) return false;
  if (viewportH <= 0 || scrollY < 0) return false;
  return scrollY >= viewportH * BACK_TO_TOP_RATIO;
}

/** CSS bottom 값 — 바닥 고정 띠가 있으면 띠 높이(--rt-h) 위 · 없으면(홈) 바닥 · 안전 영역 포함 */
export function backToTopBottom(hasTicker: boolean): string {
  const safe = "env(safe-area-inset-bottom, 0px)";
  return hasTicker ? `calc(var(--rt-h) + ${BACK_TO_TOP_GAP}px + ${safe})` : `calc(${BACK_TO_TOP_GAP}px + ${safe})`;
}
