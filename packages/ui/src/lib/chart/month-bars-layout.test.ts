// 작업 0493 — 12달 막대: 말풍선 자리 · 가로 막대 폭 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — packages/ui/src/lib/chart/month-bars-layout.ts
//   export type Rect = { x: number; y: number; w: number; h: number }   // y = 위쪽
//   export type TagIn = { key: string; cx: number; w: number; h: number; bottom: number }
//     cx = 가리킬 막대 가운데 · w h = 말풍선 몸통 크기 · bottom = 몸통 아래쪽이 넘으면 안 되는 y (값 글 위)
//   export function placeMonthTags(a: { tags: TagIn[]; obstacles: Rect[]; bounds: { left: number; right: number }; gap?: number }): { boxes: Rect & { key: string }[]; top: number }
//     - 들어온 순서대로 놓는다 (앞 말풍선이 우선) · 기본 gap 4
//     - 겹침이 없으면 x = cx − w/2 · y = bottom − h
//     - 몸통은 bounds.left ~ bounds.right 안 · 아래쪽은 bottom 이하 · 서로 · obstacles(값 글 칸) 와 겹치지 않음(gap 이상 떨어짐) — 겹치면 위로 올림
//     - top = 모든 몸통의 가장 위 y (음수일 수 있음 · 쓰는 쪽이 위 여백을 늘림)
//   export function hbarWidth(value: number, lo: number, hi: number): number   // 가로 막대 폭 % = 20 + (값 − 최저) / (최고 − 최저) × 80 · 최고 = 최저면 20~100 사이 한 값
import { describe, expect, it } from "vitest";
import { PHONE, type Rect, WIDE, hbarWidth, monthLabel, placeMonthTags, rowKind, sizes, tagStyle, tailX } from "./month-bars-layout";

const hit = (a: Rect, b: Rect, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

describe("가로 막대 폭 = 20 + (값 − 최저) / (최고 − 최저) × 80 %", () => {
  it("최저 20 · 최고 100", () => {
    expect(hbarWidth(119.8, 119.8, 138.7)).toBeCloseTo(20, 6);
    expect(hbarWidth(138.7, 119.8, 138.7)).toBeCloseTo(100, 6);
  });
  it("가운데 값은 선형", () => {
    expect(hbarWidth(129.25, 119.8, 138.7)).toBeCloseTo(60, 6);
    expect(hbarWidth(122.4, 119.8, 138.7)).toBeCloseTo(20 + ((122.4 - 119.8) / (138.7 - 119.8)) * 80, 6);
  });
  it("모두 같은 값이어도 숫자 · 20~100 사이", () => {
    const w = hbarWidth(100, 100, 100);
    expect(Number.isFinite(w)).toBe(true);
    expect(w).toBeGreaterThanOrEqual(20);
    expect(w).toBeLessThanOrEqual(100);
  });
});

describe("말풍선 자리", () => {
  const bounds = { left: 0, right: 720 };
  const T = (key: string, cx: number, bottom = 120): { key: string; cx: number; w: number; h: number; bottom: number } => ({ key, cx, w: 96, h: 30, bottom });

  it("겹침이 없으면 막대 가운데 · 값 글 바로 위", () => {
    const { boxes } = placeMonthTags({ tags: [T("now", 300)], obstacles: [], bounds });
    expect(boxes).toHaveLength(1);
    expect(boxes[0]).toMatchObject({ key: "now", x: 300 - 48, y: 120 - 30, w: 96, h: 30 });
  });

  it("말풍선 셋이 이웃 달이어도 서로 겹치지 않고 모두 bounds · bottom 안", () => {
    // 11월 가장 저렴 · 12월 이번 달 (막대 간격 50) 에 5월 가장 비쌈
    const tags = [T("high", 200), T("low", 560), T("now", 610)];
    const { boxes } = placeMonthTags({ tags, obstacles: [], bounds });
    expect(boxes.map((b) => b.key)).toEqual(["high", "low", "now"]);
    for (let i = 0; i < boxes.length; i++) {
      expect(boxes[i].x).toBeGreaterThanOrEqual(bounds.left);
      expect(boxes[i].x + boxes[i].w).toBeLessThanOrEqual(bounds.right);
      expect(boxes[i].y + boxes[i].h).toBeLessThanOrEqual(120);
      for (let j = i + 1; j < boxes.length; j++) expect(hit(boxes[i], boxes[j]), `${boxes[i].key} × ${boxes[j].key}`).toBe(false);
    }
  });

  it("값 글 칸(obstacles) 과도 겹치지 않음 — 이웃 막대의 값 글이 말풍선 자리에 걸리면 위로", () => {
    const obstacles: Rect[] = [{ x: 280, y: 100, w: 40, h: 14 }, { x: 330, y: 80, w: 40, h: 14 }];
    const { boxes } = placeMonthTags({ tags: [T("now", 310, 98)], obstacles, bounds });
    for (const o of obstacles) expect(hit(boxes[0], o), "값 글").toBe(false);
    expect(boxes[0].y + boxes[0].h).toBeLessThanOrEqual(98);
  });

  it("오른쪽 끝 · 왼쪽 끝 막대도 bounds 안으로", () => {
    const { boxes } = placeMonthTags({ tags: [T("a", 5), T("b", 716)], obstacles: [], bounds });
    expect(boxes[0].x).toBeGreaterThanOrEqual(0);
    expect(boxes[1].x + boxes[1].w).toBeLessThanOrEqual(720);
  });

  it("앞 말풍선이 우선 — 놓인 자리를 뒤 말풍선이 밀어내지 않음", () => {
    const one = placeMonthTags({ tags: [T("low", 560)], obstacles: [], bounds }).boxes[0];
    const two = placeMonthTags({ tags: [T("low", 560), T("now", 600)], obstacles: [], bounds }).boxes[0];
    expect(two).toMatchObject({ x: one.x, y: one.y });
  });

  it("top = 가장 위 말풍선의 y (쌓이면 위 여백을 늘릴 수 있게)", () => {
    const { boxes, top } = placeMonthTags({ tags: [T("a", 300, 40), T("b", 310, 40), T("c", 320, 40)], obstacles: [], bounds });
    expect(top).toBe(Math.min(...boxes.map((b) => b.y)));
    expect(top).toBeLessThan(40 - 30);
  });

  it("말풍선이 없으면 빈 목록", () => {
    expect(placeMonthTags({ tags: [], obstacles: [], bounds }).boxes).toEqual([]);
  });
});

// 작업 0586 — 월별 막대의 크기 표 · 글 색 · 꼬리 위치 (값은 옮기기 전과 같음)
describe("크기 표 PHONE · WIDE", () => {
  it("휴대폰 · 넓은 화면 값은 옮기기 전과 같음", () => {
    expect(PHONE).toEqual({ height: 300, pad: { l: 34, r: 12, t: 56, b: 34 }, barRatio: 0.68, radius: 6, step: 80, bounce: 10, monthDy: 19, tagH: 24, tagPad: 18 });
    expect(WIDE).toEqual({ height: 404, pad: { l: 58, r: 24, t: 90, b: 40 }, barRatio: 0.62, radius: 10, step: 90, bounce: 14, monthDy: 23, tagH: 30, tagPad: 24 });
  });
  it("sizes 가 화면에 맞는 표를 고름", () => {
    expect(sizes(true)).toBe(PHONE);
    expect(sizes(false)).toBe(WIDE);
  });
});

describe("월 이름 · 말풍선 색 · 꼬리 위치 · 줄 종류", () => {
  it("휴대폰은 숫자만", () => {
    expect(monthLabel(5, true)).toBe("5");
    expect(monthLabel(5, false)).toBe("5월");
  });

  it("말풍선 바탕 · 글 색 — 가장 싼 달만 진한 글", () => {
    expect(tagStyle("high")).toEqual({ color: "var(--hav-pin-expensive)", ink: "var(--hav-card)" });
    expect(tagStyle("low")).toEqual({ color: "var(--hav-sun)", ink: "var(--hav-pin-ink)" });
    expect(tagStyle("now")).toEqual({ color: "var(--hav-pin-cheap)", ink: "var(--hav-card)" });
  });

  it("꼬리는 막대 가운데 · 말풍선 양 끝에서 10 안쪽", () => {
    const box = { x: 100, y: 0, w: 80, h: 30 };
    expect(tailX(box, 140)).toBe(140);
    expect(tailX(box, 50)).toBe(110);
    expect(tailX(box, 300)).toBe(170);
  });

  it("가로 막대 줄 종류 — 최고 · 최저가 이번 달보다 먼저", () => {
    expect(rowKind({ tone: "high", now: true })).toBe("high");
    expect(rowKind({ tone: "low" })).toBe("low");
    expect(rowKind({ tone: "mid", now: true })).toBe("now");
    expect(rowKind({ tone: "mid" })).toBeNull();
    expect(rowKind({ tone: "none", now: false })).toBeNull();
  });
});
