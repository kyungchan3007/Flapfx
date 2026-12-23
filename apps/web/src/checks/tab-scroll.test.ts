// 작업 0628 의 바닥 띠 숨김 판정을 작업 0641 에 탭 바로 옮김 (shared/ticker/ticker.test.ts 에서 옮긴 그대로 · 이름만) — 구현 전에는 FAIL 이 정상
//   builder 가 git mv 할 것: apps/web/src/features/tab-bar/tab-scroll.ts
//     export const SCROLL_TOP = 120; export const SCROLL_STEP = 8; export type ScrollState = { y: number; away: boolean }
//     export function nextScroll(prev: ScrollState, y: number, max: number): ScrollState — 판정 규칙은 그대로
import { describe, expect, it } from "vitest";
import { SCROLL_STEP, SCROLL_TOP, nextScroll } from "../features/tab-bar/tab-scroll";

describe("nextScroll — 탭 바 줄임 판정", () => {
  const S = (y: number, away = false) => ({ y, away });
  it("값 고정: 맨 위 근처 120 · 걸음 8", () => {
    expect(SCROLL_TOP).toBe(120);
    expect(SCROLL_STEP).toBe(8);
  });
  it("맨 위 근처(120 이하)에서는 늘 보임", () => {
    expect(nextScroll(S(300, true), 120, 5000)).toEqual({ y: 120, away: false });
    expect(nextScroll(S(50, false), 0, 5000)).toEqual({ y: 0, away: false });
  });
  it("120 을 넘겨 내리면 숨음", () => {
    expect(nextScroll(S(200), 300, 5000)).toEqual({ y: 300, away: true });
  });
  it("올리면 나옴 (120 위)", () => {
    expect(nextScroll(S(600, true), 500, 5000)).toEqual({ y: 500, away: false });
  });
  it("8px 보다 작게 움직이면 이전 값 그대로", () => {
    const prev = S(400, true);
    expect(nextScroll(prev, 405, 5000)).toBe(prev);
    expect(nextScroll(prev, 395, 5000)).toBe(prev);
  });
  it("천천히 움직여도 기준 위치가 그대로라 8px 가 쌓이면 판정됨", () => {
    let s = S(400, false);
    for (const y of [402, 404, 406]) s = nextScroll(s, y, 5000);
    expect(s).toEqual({ y: 400, away: false });
    expect(nextScroll(s, 408, 5000)).toEqual({ y: 408, away: true });
  });
  it("정확히 8px 는 판정됨", () => {
    expect(nextScroll(S(400, false), 392, 5000)).toEqual({ y: 392, away: false });
    expect(nextScroll(S(400, false), 408, 5000)).toEqual({ y: 408, away: true });
  });
  it("음수(iOS 위로 끌어당김)는 0 으로 잘라 보임", () => {
    expect(nextScroll(S(300, true), -40, 5000)).toEqual({ y: 0, away: false });
  });
  it("max 를 넘는 값(아래로 끌어당김)은 max 로 잘라 판정", () => {
    const prev = S(1000, false);
    expect(nextScroll(prev, 1200, 1000)).toBe(prev); // 잘린 값이 이전과 같아 그대로
    expect(nextScroll(S(900, false), 1200, 1000)).toEqual({ y: 1000, away: true });
  });
  it("max 가 음수면 0 으로 보고 보임", () => {
    expect(nextScroll(S(300, true), 500, -20)).toEqual({ y: 0, away: false });
  });
});
