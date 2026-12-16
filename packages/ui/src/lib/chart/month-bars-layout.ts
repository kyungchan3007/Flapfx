// 12달 막대 계산 — 말풍선 자리 · 가로 막대 폭 (작업 0493 · 테스트 month-bars-layout.test.ts) · 순수 함수
export type Rect = { x: number; y: number; w: number; h: number };
/** cx = 가리킬 막대 가운데 · w h = 말풍선 몸통 크기 · bottom = 몸통 아래쪽이 넘으면 안 되는 y */
export type TagIn = { key: string; cx: number; w: number; h: number; bottom: number };
export type TagBox = Rect & { key: string };

const hit = (a: Rect, b: Rect, gap: number) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/** 들어온 순서대로 놓는다(앞 말풍선 우선) · 겹치면 겹친 것 위로 올림 · top = 가장 위 몸통의 y */
export function placeMonthTags(a: { tags: TagIn[]; obstacles: Rect[]; bounds: { left: number; right: number }; gap?: number }): { boxes: TagBox[]; top: number } {
  const gap = a.gap ?? 4;
  const boxes: TagBox[] = [];
  for (const t of a.tags) {
    const x = Math.max(a.bounds.left, Math.min(a.bounds.right - t.w, t.cx - t.w / 2));
    let y = t.bottom - t.h;
    for (let guard = 0; guard < 64; guard++) {
      const box = { x, y, w: t.w, h: t.h };
      const hits = [...a.obstacles, ...boxes].filter((o) => hit(box, o, gap));
      if (hits.length === 0) break;
      y = Math.min(...hits.map((o) => o.y)) - t.h - gap;
    }
    boxes.push({ key: t.key, x, y, w: t.w, h: t.h });
  }
  return { boxes, top: boxes.length === 0 ? 0 : Math.min(...boxes.map((b) => b.y)) };
}

/** 가로 막대 폭 % = 20 + (값 - 최저) / (최고 - 최저) × 80 · 최고 = 최저면 60 */
export function hbarWidth(value: number, lo: number, hi: number): number {
  return hi === lo ? 60 : 20 + ((value - lo) / (hi - lo)) * 80;
}

/** 휴대폰(폭 < 560) · 넓은 화면의 크기 값 (작업 0586 에 month-bars.tsx 에서 옮김) */
export const PHONE = {
  height: 300,
  pad: { l: 34, r: 12, t: 56, b: 34 },
  /** 달 한 칸에서 막대가 차지하는 비율 · 위 모서리 */
  barRatio: 0.68,
  radius: 6,
  /** 다음 달 막대가 자라기 시작하는 간격(ms) · 가장 비싼 · 싼 달이 튀는 높이 */
  step: 80,
  bounce: 10,
  monthDy: 19,
  /** 말풍선 높이 · 글 좌우 여백 합 */
  tagH: 24,
  tagPad: 18,
};
export const WIDE: typeof PHONE = {
  height: 404,
  pad: { l: 58, r: 24, t: 90, b: 40 },
  barRatio: 0.62,
  radius: 10,
  step: 90,
  bounce: 14,
  monthDy: 23,
  tagH: 30,
  tagPad: 24,
};
export const sizes = (phone: boolean) => (phone ? PHONE : WIDE);

export type TagKind = "high" | "low" | "now";

/** 달 이름 — 휴대폰은 숫자만 */
export const monthLabel = (month: number, phone: boolean) => (phone ? String(month) : `${month}월`);

/** 말풍선 바탕 · 글 색 */
export function tagStyle(kind: TagKind): { color: string; ink: string } {
  if (kind === "low") return { color: "var(--hav-sun)", ink: "var(--hav-pin-ink)" };
  return { color: kind === "high" ? "var(--hav-pin-expensive)" : "var(--hav-pin-cheap)", ink: "var(--hav-card)" };
}

/** 말풍선 꼬리 x — 막대 가운데를 향하되 몸통 양 끝에서 10px 안쪽까지만 */
export const tailX = (box: Rect, cx: number) => Math.max(box.x + 10, Math.min(box.x + box.w - 10, cx));

/** 가로 막대 줄의 꼬리표 종류 — 비쌈 · 쌈이 이번 달보다 먼저 */
export function rowKind({ tone, now }: { tone: "high" | "low" | "mid" | "none"; now?: boolean }): TagKind | null {
  if (tone === "high" || tone === "low") return tone;
  return now ? "now" : null;
}
