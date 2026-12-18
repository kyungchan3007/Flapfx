// hero 캐러셀 순수 계산 (작업 0385 · 0436) — 장 순서 · 장별 시간 · 다음/이전 · 밀기 판정 · 남은 시간 · 접근성 이름 · 그리기는 hero-carousel.tsx · 상태는 use-hero-carousel.ts
export type SlideId = "card" | "board" | "sea";

/** 장 순서 — 처음 열리면 첫 장(12월 동남아 엽서) · sea = 여행 타이밍 */
export const SLIDES: readonly SlideId[] = ["card", "board", "sea"];

/** 자동 넘김 장별 시간(ms) */
export const SLIDE_MS: Record<SlideId, number> = { card: 7000, board: 7000, sea: 7000 };

/** 옆으로 밀기 최소 거리(px) */
export const SWIPE_MIN = 50;

/** 가로 · 세로를 정하는 최소 움직임(px · 작업 0614) */
export const DRAG_SLOP = 10;
/** 놓은 속도를 재는 구간(ms) */
const VELOCITY_WINDOW_MS = 100;
/** 놓은 속도(px/초)에 곱해 도착 자리를 어림하는 값(초 · 감속 0.998) */
const GLIDE_S = 0.499;
/** 넘어가는 기준 거리의 최대(px) */
const SETTLE_MAX = 240;

/** 접근성 이름에 쓰는 장 제목 */
export const SLIDE_LABEL: Record<SlideId, string> = { card: "12월엔 동남아로", board: "12월 동남아, 물가는 한국의 절반", sea: "여행 타이밍" };

export const CAROUSEL_COPY = { name: "오늘의 여행 소식", role: "캐러셀", slideRole: "장", dots: "첫 화면 고르기", prev: "이전 장", next: "다음 장", stop: "자동 넘김 멈춤", play: "자동 넘김 재생" } as const;

/** 장 이름 "1 / 3 · 12월엔 동남아로" */
export const slideName = (id: SlideId): string => `${SLIDES.indexOf(id) + 1} / ${SLIDES.length} · ${SLIDE_LABEL[id]}`;

/** 점 단추 이름 "1번째 장: 12월엔 동남아로" */
export const dotName = (id: SlideId): string => `${SLIDES.indexOf(id) + 1}번째 장: ${SLIDE_LABEL[id]}`;

export const slideMs = (id: SlideId): number => SLIDE_MS[id];

const at = (id: SlideId, step: number): SlideId => SLIDES[(SLIDES.indexOf(id) + step + SLIDES.length) % SLIDES.length];

/** 다음 장 — 마지막 다음은 처음 */
export const nextSlide = (id: SlideId): SlideId => at(id, 1);

/** 이전 장 — 처음 이전은 마지막 */
export const prevSlide = (id: SlideId): SlideId => at(id, -1);

/** dx = 끝 x − 시작 x · 왼쪽으로 밂(≤ −50) = 다음 · 오른쪽으로 밂(≥ 50) = 이전 · 그 사이는 넘기지 않음 */
export function swipeDirection(dx: number): "next" | "prev" | null {
  if (dx <= -SWIPE_MIN) return "next";
  if (dx >= SWIPE_MIN) return "prev";
  return null;
}

/** 미는 방향 — 아직 모르면 null · 같으면 세로(페이지 스크롤이 먼저) */
export function lockAxis(dx: number, dy: number): "x" | "y" | null {
  if (Math.abs(dx) < DRAG_SLOP && Math.abs(dy) < DRAG_SLOP) return null;
  return Math.abs(dx) > Math.abs(dy) ? "x" : "y";
}

/** 놓은 속도(px/초 · 오른쪽 +) — now 앞 100ms 안의 첫 · 마지막 표본으로 · 멈췄다 놓으면 0 */
export function releaseVelocity(samples: { x: number; t: number }[], now: number): number {
  const recent = samples.filter((s) => now - s.t <= VELOCITY_WINDOW_MS);
  if (recent.length < 2) return 0;
  const first = recent[0];
  const last = recent[recent.length - 1];
  return last.t === first.t ? 0 : ((last.x - first.x) / (last.t - first.t)) * 1000;
}

/** 놓았을 때 갈 장 — 도착 자리가 폭의 절반(최대 240px)을 넘으면 · 되돌리는 쪽으로 튕기면 제자리 */
export function settleTarget(x: number, velocity: number, width: number): "next" | "prev" | null {
  const landing = x + velocity * GLIDE_S;
  const threshold = Math.min(width / 2, SETTLE_MAX);
  if (x < 0 && landing <= -threshold) return "next";
  if (x > 0 && landing >= threshold) return "prev";
  return null;
}

/** 장 시간에서 지나간 시간을 뺀 남은 시간 — 0 ~ 장 시간으로 자름(마우스 멈춤 뒤 남은 시간부터 이어가려고) */
export const remainingMs = (id: SlideId, elapsedMs: number): number => Math.min(SLIDE_MS[id], Math.max(0, SLIDE_MS[id] - elapsedMs));

/** 입력 · 고르기 칸인가 — 여기에 초점이 가거나 값이 들어가면 자동 넘김을 끔 */
export const isEntryField = (tag: string): boolean => ["INPUT", "SELECT", "TEXTAREA"].includes(tag.toUpperCase());
