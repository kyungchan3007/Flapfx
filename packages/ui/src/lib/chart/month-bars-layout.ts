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
