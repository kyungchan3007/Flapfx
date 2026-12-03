// 작업 0385 · 0436 — hero 캐러셀 순수 계산
//   0436: 장은 card(12월 동남아 엽서) → board(동남아 안내판) → sea(여행 타이밍) · 각 7초 · 블프 장은 목록에서 뺌 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
import { describe, expect, it } from "vitest";
import { SLIDES, SLIDE_MS, SWIPE_MIN, nextSlide, prevSlide, remainingMs, slideMs, swipeDirection } from "./carousel";

describe("장 순서 · 시간", () => {
  it("세 장 — 엽서(처음 열리면 이 장) → 안내판 → 여행 타이밍", () => {
    expect(SLIDES).toEqual(["card", "board", "sea"]);
  });
  it("장 시간 — 모두 7초", () => {
    expect(SLIDE_MS).toEqual({ card: 7000, board: 7000, sea: 7000 });
    for (const id of SLIDES) expect(slideMs(id)).toBe(7000);
  });
});

describe("다음 · 이전", () => {
  it("다음 — card → board → sea → card (돌아감)", () => {
    expect(SLIDES.map(nextSlide)).toEqual(["board", "sea", "card"]);
  });
  it("이전 — card → sea (돌아감)", () => {
    expect(SLIDES.map(prevSlide)).toEqual(["sea", "card", "board"]);
  });
});

describe("밀기 판정 — |dx| ≥ 50", () => {
  it("최소 거리는 50px", () => {
    expect(SWIPE_MIN).toBe(50);
  });
  it("왼쪽으로 50px 이상 밀면 다음 · 오른쪽으로 50px 이상이면 이전", () => {
    expect(swipeDirection(-50)).toBe("next");
    expect(swipeDirection(-120)).toBe("next");
    expect(swipeDirection(50)).toBe("prev");
    expect(swipeDirection(300)).toBe("prev");
  });
  it("50px 미만이면 넘기지 않음(null) · 0 도 null", () => {
    for (const dx of [0, 1, -1, 49, -49, 49.9, -49.9]) expect(swipeDirection(dx), String(dx)).toBeNull();
  });
});

describe("남은 시간 — 마우스 멈춤 뒤 이어가기", () => {
  it("지나간 만큼 빼고 0 ~ 장 시간으로 자름", () => {
    expect(remainingMs("card", 0)).toBe(7000);
    expect(remainingMs("card", 3000)).toBe(4000);
    expect(remainingMs("sea", 99999)).toBe(0);
    expect(remainingMs("board", -500)).toBe(7000);
  });
});
