// 작업 0495 — "맨 위로" 버튼의 보임 판정 · 아래 여백 계산 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것: apps/web/src/features/back-to-top/back-to-top-view.ts (순수 함수 · React · DOM 없음)
//   export const BACK_TO_TOP_RATIO = 0.5   — 화면 높이의 몇 배 내려가면 보이는가 (prd "한 화면 반쯤")
//   export const BACK_TO_TOP_GAP = 16      — 띠 위(띠가 없으면 바닥) 간격 px
//   export function backToTopVisible(scrollY: number, viewportH: number, overlayOpen: boolean): boolean
//     - scrollY >= viewportH * 0.5 이면 true (경계 포함) · 그보다 위면 false
//     - overlayOpen(바텀 시트 · 패널 · 메뉴가 열림)이면 항상 false
//     - 숫자가 아니거나(NaN · Infinity) viewportH 가 0 이하이거나 scrollY 가 음수(iOS 끌어당김)면 false
//   export function backToTopBottom(hasTicker: boolean): string  — CSS bottom 값 (안전 영역 포함)
//     - 띠가 있는 페이지: "calc(var(--rt-h) + 16px + env(safe-area-inset-bottom, 0px))"
//     - 띠가 없는 홈:     "calc(16px + env(safe-area-inset-bottom, 0px))"
//   그리는 곳(testid · e2e): features/back-to-top/back-to-top.tsx — e2e/back-to-top.spec.ts 머리말 참고
import { describe, expect, it } from "vitest";
import { BACK_TO_TOP_GAP, BACK_TO_TOP_RATIO, backToTopBottom, backToTopVisible } from "./back-to-top-view";

describe("기준 값", () => {
  it("한 화면의 0.5배 · 간격 16px", () => {
    expect(BACK_TO_TOP_RATIO).toBe(0.5);
    expect(BACK_TO_TOP_GAP).toBe(16);
  });
});

describe("backToTopVisible — 한 화면 반쯤 내려가면 보임", () => {
  it("맨 위(0)에서는 숨음", () => expect(backToTopVisible(0, 800, false)).toBe(false));
  it("반 화면 바로 위(399)는 숨음", () => expect(backToTopVisible(399, 800, false)).toBe(false));
  it("반 화면 경계(400)는 보임", () => expect(backToTopVisible(400, 800, false)).toBe(true));
  it("반 화면 넘게(401 · 5000)는 보임", () => {
    expect(backToTopVisible(401, 800, false)).toBe(true);
    expect(backToTopVisible(5000, 800, false)).toBe(true);
  });
  it("화면 높이가 다르면 경계도 달라짐(휴대폰 667 → 333.5)", () => {
    expect(backToTopVisible(333, 667, false)).toBe(false);
    expect(backToTopVisible(334, 667, false)).toBe(true);
  });
});

describe("backToTopVisible — 열린 창이 있으면 숨음", () => {
  it("보일 위치여도 열려 있으면 숨음", () => {
    expect(backToTopVisible(5000, 800, true)).toBe(false);
    expect(backToTopVisible(400, 800, true)).toBe(false);
  });
  it("맨 위 + 열림도 숨음", () => expect(backToTopVisible(0, 800, true)).toBe(false));
});

describe("backToTopVisible — 이상한 값은 숨음(지어내지 않음)", () => {
  it("음수 스크롤(iOS 끌어당김)", () => expect(backToTopVisible(-50, 800, false)).toBe(false));
  it("화면 높이 0 · 음수", () => {
    expect(backToTopVisible(100, 0, false)).toBe(false);
    expect(backToTopVisible(100, -1, false)).toBe(false);
  });
  it("NaN · Infinity", () => {
    expect(backToTopVisible(Number.NaN, 800, false)).toBe(false);
    expect(backToTopVisible(500, Number.NaN, false)).toBe(false);
    expect(backToTopVisible(Number.POSITIVE_INFINITY, 800, false)).toBe(false);
    expect(backToTopVisible(500, Number.POSITIVE_INFINITY, false)).toBe(false);
  });
});

describe("backToTopBottom — 띠 위 16px · 홈은 바닥 16px · 안전 영역 더함", () => {
  it("띠 있음: 띠 높이 변수 + 16px + 안전 영역", () => expect(backToTopBottom(true)).toBe("calc(var(--rt-h) + 16px + env(safe-area-inset-bottom, 0px))"));
  it("띠 없음(홈): 16px + 안전 영역", () => expect(backToTopBottom(false)).toBe("calc(16px + env(safe-area-inset-bottom, 0px))"));
});
