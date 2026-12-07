// 흐름 · 모션 상태 확인용 — vitest 는 "움직임 줄이기"로 돌아, 이 스토리에서만 motion 의 값을 끄고 끝나면 되돌림
import { hasReducedMotionListener, prefersReducedMotion } from "motion-dom";

export function allowMotion() {
  const before = { listener: hasReducedMotionListener.current, reduce: prefersReducedMotion.current };
  hasReducedMotionListener.current = true;
  prefersReducedMotion.current = false;
  return () => {
    hasReducedMotionListener.current = before.listener;
    prefersReducedMotion.current = before.reduce;
  };
}
