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

/** matchMedia 로 직접 읽는 부품용 — 이 스토리에서만 "움직임 줄이기"를 켜거나 끔 · 끝나면 되돌림 (작업 0510) */
export function reducedMedia(reduce: boolean) {
  const real = window.matchMedia;
  window.matchMedia = (q: string) => real.call(window, q.includes("prefers-reduced-motion") ? (reduce ? "all" : "not all") : q);
  return () => {
    window.matchMedia = real;
  };
}
