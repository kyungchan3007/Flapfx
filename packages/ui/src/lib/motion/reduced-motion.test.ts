// 작업 0579 — 움직임 줄이기 질의 한 곳 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   builder 가 만들 것: packages/ui/src/lib/motion/reduced-motion.ts
//     export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
//     export function prefersReducedMotion(): boolean;   // window 가 없으면(서버) false · matchMedia(REDUCED_MOTION_QUERY).matches 를 그대로 돌려줌 · matchMedia 가 없는 환경도 false
import { afterEach, describe, expect, it, vi } from "vitest";
import { REDUCED_MOTION_QUERY, prefersReducedMotion } from "./reduced-motion";

afterEach(() => vi.unstubAllGlobals());

const withMatchMedia = (matches: boolean) => {
  const matchMedia = vi.fn((query: string) => ({ matches, media: query }));
  vi.stubGlobal("window", { matchMedia });
  vi.stubGlobal("matchMedia", matchMedia);
  return matchMedia;
};

describe("REDUCED_MOTION_QUERY", () => {
  it("표준 질의 글자 그대로", () => {
    expect(REDUCED_MOTION_QUERY).toBe("(prefers-reduced-motion: reduce)");
  });
});

describe("prefersReducedMotion", () => {
  it("window 가 없으면(서버 그림) false · 오류 없음", () => {
    vi.stubGlobal("window", undefined);
    expect(prefersReducedMotion()).toBe(false);
  });

  it("matchMedia 가 없는 환경도 false", () => {
    vi.stubGlobal("window", {});
    expect(prefersReducedMotion()).toBe(false);
  });

  it("움직임 줄이기를 켠 사람은 true — 질의는 REDUCED_MOTION_QUERY 로 한 번 물음", () => {
    const matchMedia = withMatchMedia(true);
    expect(prefersReducedMotion()).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
  });

  it("끈 사람은 false", () => {
    withMatchMedia(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it("부를 때마다 지금 설정을 다시 읽음(설정을 바꾸면 따라감)", () => {
    const state = { matches: false };
    vi.stubGlobal("window", { matchMedia: () => state });
    expect(prefersReducedMotion()).toBe(false);
    state.matches = true;
    expect(prefersReducedMotion()).toBe(true);
  });
});
