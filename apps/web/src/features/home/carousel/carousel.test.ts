// 작업 0385 · 0436 — hero 캐러셀 순수 계산
//   0436: 장은 card(12월 동남아 엽서) → board(동남아 안내판) → sea(여행 타이밍) · 각 7초 · 블프 장은 목록에서 뺌 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
import { describe, expect, it } from "vitest";
import { DRAG_SLOP, SLIDES, SLIDE_MS, SWIPE_MIN, lockAxis, nextSlide, prevSlide, releaseVelocity, remainingMs, settleTarget, slideMs, swipeDirection } from "./carousel";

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

// 작업 0614 — 손가락을 따라오는 밀기 판정 (이름 · 값은 sdd 0614 에 고정)
describe("lockAxis — 미는 방향 정하기", () => {
  it("둘 다 10px 미만이면 아직 모름(null)", () => {
    expect(DRAG_SLOP).toBe(10);
    for (const [dx, dy] of [[0, 0], [9, 9], [-9.9, 3], [3, -9.9]]) expect(lockAxis(dx, dy), `${dx},${dy}`).toBeNull();
  });
  it("가로가 더 크면 x · 아니면 y (같으면 y — 페이지 스크롤이 먼저)", () => {
    expect(lockAxis(10, 0)).toBe("x");
    expect(lockAxis(-30, 12)).toBe("x");
    expect(lockAxis(0, 10)).toBe("y");
    expect(lockAxis(12, -30)).toBe("y");
    expect(lockAxis(15, 15)).toBe("y");
  });
});

describe("releaseVelocity — 놓은 속도 (px/초 · 오른쪽 +)", () => {
  it("마지막 100ms 의 첫 표본과 마지막 표본으로 계산", () => {
    expect(releaseVelocity([{ x: 0, t: 0 }, { x: 10, t: 20 }, { x: 50, t: 50 }], 50)).toBeCloseTo(1000);
    expect(releaseVelocity([{ x: 0, t: 0 }, { x: -20, t: 40 }], 40)).toBeCloseTo(-500);
  });
  it("100ms 보다 앞의 표본은 쓰지 않음", () => {
    expect(releaseVelocity([{ x: -500, t: 0 }, { x: 0, t: 200 }, { x: 30, t: 250 }], 260)).toBeCloseTo(600);
  });
  it("멈췄다 놓으면 0 · 표본이 1개 이하이거나 시간 차가 0 이면 0", () => {
    expect(releaseVelocity([{ x: 0, t: 0 }, { x: 80, t: 50 }], 300)).toBe(0);
    expect(releaseVelocity([{ x: 0, t: 0 }, { x: 80, t: 200 }], 200)).toBe(0);
    expect(releaseVelocity([{ x: 40, t: 10 }], 10)).toBe(0);
    expect(releaseVelocity([], 10)).toBe(0);
    expect(releaseVelocity([{ x: 0, t: 10 }, { x: 40, t: 10 }], 10)).toBe(0);
  });
});

describe("settleTarget — 놓았을 때 갈 장 (도착 자리 x + 속도 × 0.499 · 기준 min(폭 ÷ 2, 240))", () => {
  it("폭 390 (기준 195) 의 예", () => {
    expect(settleTarget(-60, -100, 390)).toBeNull();
    expect(settleTarget(-40, -500, 390)).toBe("next");
    expect(settleTarget(-200, 0, 390)).toBe("next");
    expect(settleTarget(-200, 600, 390)).toBeNull(); // 되돌리는 쪽으로 튕기면 제자리
    expect(settleTarget(40, 500, 390)).toBe("prev");
    expect(settleTarget(0, -900, 390)).toBeNull();
  });
  it("기준 경계 — 딱 절반이면 넘어감 · 속도는 0.499 배", () => {
    expect(settleTarget(-195, 0, 390)).toBe("next");
    expect(settleTarget(195, 0, 390)).toBe("prev");
    expect(settleTarget(-194, 0, 390)).toBeNull();
    expect(settleTarget(-10, -400, 390)).toBe("next"); // 209.6
    expect(settleTarget(-10, -370, 390)).toBeNull(); // 194.6
  });
  it("넓은 화면은 기준이 240px 를 넘지 않음", () => {
    expect(settleTarget(-239, 0, 1280)).toBeNull();
    expect(settleTarget(-240, 0, 1280)).toBe("next");
    expect(settleTarget(240, 0, 1280)).toBe("prev");
  });
});
