// 작업 0494 — 휴대폰 칩 줄: 한 줄에 들어가는 칩 수 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — apps/web/src/features/currencies/chips/chip-fit.ts
//   export function chipFit(a: { widths: number[]; rowWidth: number; gap: number; moreWidth: number }): { shown: number; hidden: number }
//     widths = 칩 폭(px) · 줄에 놓일 순서대로(첫 칸 = 지금 통화) · rowWidth = 칩 줄 폭 · gap = 칩 사이 간격 · moreWidth = "더보기 +N" 버튼 폭
//     shown + hidden = widths.length
//     1. 칩이 모두 들어가면(합 + 사이 간격 ≤ rowWidth) 더보기 없이 모두 보임 → hidden 0
//     2. 아니면 더보기 자리(간격 + moreWidth)를 빼고 들어가는 만큼 앞에서부터 → hidden ≥ 1 (더보기 +hidden)
//     3. 칩이 하나도 안 들어가는 폭이어도 첫 칸(지금 통화)은 늘 보임 → shown ≥ 1 (칩이 있을 때)
//     4. 칩이 없으면 { shown: 0, hidden: 0 } · rowWidth 가 0 이하 · NaN(아직 못 쟀음)이면 모두 보임(서버 첫 그림 · 넘치는 칩은 CSS 가 자름)
import { describe, expect, it } from "vitest";
import { chipFit } from "./chip-fit";

const W = 90; // 칩 하나
const MORE = 100;
const fit = (n: number, rowWidth: number, widths = Array<number>(n).fill(W)) => chipFit({ widths, rowWidth, gap: 8, moreWidth: MORE });

describe("모두 들어가면 더보기 없음", () => {
  it("칩 2개 · 줄 288(320 폭) → 모두 · 더보기 없음", () => {
    expect(fit(2, 288)).toEqual({ shown: 2, hidden: 0 });
  });
  it("딱 맞는 폭(칩 3개 = 90×3 + 8×2 = 286) → 모두", () => {
    expect(fit(3, 286)).toEqual({ shown: 3, hidden: 0 });
  });
  it("1칸 모자라면(285) 더보기 자리를 빼고 다시 셈", () => {
    // 칩 2개 + 간격 + 더보기 = 90 + 8 + 90 + 8 + 100 = 296 > 285 → 칩 1개 + 더보기 = 198
    expect(fit(3, 285)).toEqual({ shown: 1, hidden: 2 });
  });
});

describe("넘치면 더보기 자리를 빼고 들어가는 만큼", () => {
  it("320 폭(줄 288) · 칩 5개 → 칩 1개 + 더보기 +4 (시안)", () => {
    expect(fit(5, 288)).toEqual({ shown: 1, hidden: 4 });
  });
  it("390 폭(줄 358) · 칩 5개 → 칩 2개 + 더보기 +3 (시안)", () => {
    expect(fit(5, 358)).toEqual({ shown: 2, hidden: 3 });
  });
  it("430 폭(줄 398) · 칩 5개 → 칩 3개 + 더보기 +2 (시안)", () => {
    expect(fit(5, 398)).toEqual({ shown: 3, hidden: 2 });
  });
  it("보이는 칩 + 간격 + 더보기가 줄 폭을 넘지 않음", () => {
    for (let row = 200; row <= 639; row += 7) {
      const { shown, hidden } = fit(8, row);
      expect(shown + hidden).toBe(8);
      if (hidden > 0 && shown > 1) expect(shown * W + (shown - 1) * 8 + 8 + MORE, `줄 ${row}`).toBeLessThanOrEqual(row);
    }
  });
  it("폭이 넓어질수록 보이는 칩은 줄지 않음", () => {
    let prev = 0;
    for (let row = 100; row <= 700; row += 5) {
      const { shown } = fit(10, row);
      expect(shown).toBeGreaterThanOrEqual(prev);
      prev = shown;
    }
  });
});

describe("칩 폭이 서로 달라도 앞에서부터", () => {
  it("첫 칸이 넓으면(지금 통화) 그만큼 덜 들어감", () => {
    // 120 + 8 + 90 = 218 · 더보기까지 326 > 300 → 칩 1개(120) + 8 + 100 = 228 ≤ 300 · 2개는 326 > 300
    expect(fit(4, 300, [120, 90, 90, 90])).toEqual({ shown: 1, hidden: 3 });
    expect(fit(4, 330, [120, 90, 90, 90])).toEqual({ shown: 2, hidden: 2 });
  });
  it("뒤의 좁은 칩이 앞 칩을 건너뛰어 들어가지 않음 — 순서대로만", () => {
    expect(fit(3, 250, [90, 200, 40])).toEqual({ shown: 1, hidden: 2 });
  });
});

describe("가장자리", () => {
  it("칩 하나도 안 들어가는 폭이어도 첫 칸은 보임", () => {
    expect(fit(5, 50)).toEqual({ shown: 1, hidden: 4 });
    expect(fit(5, 120)).toEqual({ shown: 1, hidden: 4 });
  });
  it("칩이 하나뿐이면 아무리 좁아도 더보기 없음", () => {
    expect(fit(1, 40)).toEqual({ shown: 1, hidden: 0 });
  });
  it("칩이 없으면 0 · 0", () => {
    expect(fit(0, 288, [])).toEqual({ shown: 0, hidden: 0 });
  });
  it("아직 못 쟀음(0 · 음수 · NaN)이면 모두 보임 (잘라 숨기는 것은 CSS)", () => {
    expect(fit(5, 0)).toEqual({ shown: 5, hidden: 0 });
    expect(fit(5, -1)).toEqual({ shown: 5, hidden: 0 });
    expect(fit(5, Number.NaN)).toEqual({ shown: 5, hidden: 0 });
  });
  it("숨은 칩 수 = 더보기 +N 의 N", () => {
    const { shown, hidden } = fit(7, 358);
    expect(hidden).toBe(7 - shown);
  });
});
