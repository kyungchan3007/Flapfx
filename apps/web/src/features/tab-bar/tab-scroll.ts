// 내려 읽으면 탭 바를 줄이고 올리면 되돌리는 판정 (작업 0628 의 바닥 띠 판정을 작업 0641 에 옮김) — 순수 함수
/** 맨 위에서 이만큼(px) 안쪽은 늘 보임 */
export const SCROLL_TOP = 120;
/** 이만큼(px) 이상 움직여야 방향을 바꿈 — 기준 위치는 판정될 때만 옮겨 천천히 움직여도 쌓임 */
export const SCROLL_STEP = 8;
export type ScrollState = { y: number; away: boolean };

/** 스크롤 한 번의 다음 상태 — y 는 0 ~ max 로 자름(iOS 끌어당김에 흔들리지 않음 · max 가 음수면 0) */
export function nextScroll(prev: ScrollState, y: number, max: number): ScrollState {
  const at = Math.min(Math.max(0, y), Math.max(0, max));
  if (at <= SCROLL_TOP) return { y: at, away: false };
  if (Math.abs(at - prev.y) < SCROLL_STEP) return prev;
  return { y: at, away: at > prev.y };
}
