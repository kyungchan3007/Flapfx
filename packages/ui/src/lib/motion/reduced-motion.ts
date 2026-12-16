// 움직임 줄이기 설정 읽기 (작업 0579) — TS 에서 이 설정을 묻는 곳은 모두 여기 · 질의 글자는 이 파일에만
//   CSS 는 표준 @media (prefers-reduced-motion: reduce) 그대로 · tsx 클래스는 Tailwind 기본 motion-safe:
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** 지금 움직임 줄이기를 켰는지 — 브라우저가 아니면(서버 · 검사) false */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
