// 작업 0553 — 홈 h1 한 줄 문장 만들기 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — apps/web/src/features/home/common/home-title.ts (순수 함수 · tsx 에 로직 두지 않음)
//   export type TitlePiece = { text: string; em?: true }          // em = "낮은 편" 강조 조각 (화면은 기존 "12월" 노랑 토큰)
//   export type HomeTitle = { wide: TitlePiece[]; short: TitlePiece[] }
//   export function homeTitle(signals: readonly { currency: string; signal: "cheap" | "normal" | "expensive" | null }[], date: string | null): HomeTitle
//     - 신호가 있는 통화 N개 · 그중 cheap M개 · date = 최신 환율 날짜("2026-12-04") → "12.04"
//     - 모두 낮음(M = N):  넓은 "오늘 환전 타이밍 · 12.04 기준 통화 N개 모두 90일 중 " + em "낮은 편"
//                          짧은 "환전 타이밍 · 통화 N개 모두 " + em "낮은 편"
//     - 일부(M < N):       넓은 "오늘 환전 타이밍 · 12.04 기준 통화 N개 중 M개가 90일 중 " + em "낮은 편"
//                          짧은 "환전 타이밍 · 통화 M/N개 " + em "낮은 편"
//     - 낮은 편이 0개(신호는 있으나 cheap 없음): 아래 "못 받음"과 같음 — "오늘 환전 타이밍" 만 (강조 없음 · "N개 중 0개가" 쓰지 않음) (lead 결정 12-12)
//     - 신호 · 날짜를 못 받음(빈 목록 · 신호 없음 · date 없음): 넓은 · 짧은 모두 [{ text: "오늘 환전 타이밍" }] 만 (숫자 · 날짜를 지어내지 않음 · em 없음)
//   조각 글을 이으면 한 문장 · 강조는 "낮은 편" 한 조각뿐
import { describe, expect, it } from "vitest";
import { homeTitle } from "./home-title";

type Row = { currency: string; signal: "cheap" | "normal" | "expensive" | null };
const rows = (signals: Row["signal"][]): Row[] => signals.map((signal, i) => ({ currency: `C${i}`, signal }));
const join = (pieces: { text: string }[]) => pieces.map((p) => p.text).join("");
const emOf = (pieces: { text: string; em?: true }[]) => pieces.filter((p) => p.em).map((p) => p.text);
const DATE = "2026-12-04";

describe("homeTitle — 모두 낮은 편", () => {
  const t = homeTitle(rows(["cheap", "cheap", "cheap", "cheap", "cheap"]), DATE);
  it("넓은 문장", () => {
    expect(join(t.wide)).toBe("오늘 환전 타이밍 · 12.04 기준 통화 5개 모두 90일 중 낮은 편");
  });
  it("짧은 문장", () => {
    expect(join(t.short)).toBe("환전 타이밍 · 통화 5개 모두 낮은 편");
  });
  it("강조 조각은 '낮은 편' 하나 · 문장 맨 끝", () => {
    expect(emOf(t.wide)).toEqual(["낮은 편"]);
    expect(emOf(t.short)).toEqual(["낮은 편"]);
    expect(t.wide.at(-1)).toEqual({ text: "낮은 편", em: true });
    expect(t.short.at(-1)).toEqual({ text: "낮은 편", em: true });
  });
});

describe("homeTitle — 일부만 낮은 편", () => {
  const t = homeTitle(rows(["cheap", "normal", "expensive", "cheap", "normal", "cheap", null]), DATE);
  it("신호가 있는 통화만 센다 (null 신호는 개수에서 뺌)", () => {
    expect(join(t.wide)).toBe("오늘 환전 타이밍 · 12.04 기준 통화 6개 중 3개가 90일 중 낮은 편");
    expect(join(t.short)).toBe("환전 타이밍 · 통화 3/6개 낮은 편");
  });
  it("강조 조각은 '낮은 편' 하나", () => {
    expect(emOf(t.wide)).toEqual(["낮은 편"]);
    expect(emOf(t.short)).toEqual(["낮은 편"]);
  });
  it("개수가 바뀌면 문장도 따라 바뀜 (고정 글 아님)", () => {
    expect(join(homeTitle(rows(["cheap", "normal"]), DATE).short)).toBe("환전 타이밍 · 통화 1/2개 낮은 편");
    expect(join(homeTitle(rows(["cheap", "cheap", "normal", "normal", "normal", "normal", "normal", "normal", "normal", "normal"]), DATE).wide)).toBe("오늘 환전 타이밍 · 12.04 기준 통화 10개 중 2개가 90일 중 낮은 편");
  });
});

describe("homeTitle — 날짜 표기", () => {
  it("월 · 일은 두 자리로 이어서 MM.DD", () => {
    expect(join(homeTitle(rows(["cheap"]), "2027-01-05").wide)).toContain("· 01.05 기준");
    expect(join(homeTitle(rows(["cheap"]), "2026-11-30").wide)).toContain("· 11.30 기준");
  });
});

describe("homeTitle — 신호 · 날짜를 못 받음", () => {
  const bare = [{ text: "오늘 환전 타이밍" }];
  it("신호 목록이 비면 '오늘 환전 타이밍' 만", () => {
    const t = homeTitle([], DATE);
    expect(t.wide).toEqual(bare);
    expect(t.short).toEqual(bare);
  });
  it("모든 신호가 null 이어도 '오늘 환전 타이밍' 만 (개수를 지어내지 않음)", () => {
    const t = homeTitle(rows([null, null, null]), DATE);
    expect(t.wide).toEqual(bare);
    expect(t.short).toEqual(bare);
  });
  it("날짜가 없으면 '오늘 환전 타이밍' 만 (날짜를 지어내지 않음)", () => {
    const t = homeTitle(rows(["cheap", "normal"]), null);
    expect(t.wide).toEqual(bare);
    expect(t.short).toEqual(bare);
  });
  it("낮은 편이 0개면 '오늘 환전 타이밍' 만 · 강조 없음 · 'N개 중 0개가' 쓰지 않음", () => {
    const t = homeTitle(rows(["normal", "expensive", "normal", "expensive"]), DATE);
    expect(t.wide).toEqual(bare);
    expect(t.short).toEqual(bare);
    expect(emOf(t.wide)).toEqual([]);
    expect(join(t.wide) + join(t.short)).not.toMatch(/0개|\d|낮은 편/);
  });
  it("숫자 · '낮은 편' 글자가 하나도 없음", () => {
    const t = homeTitle([], null);
    expect(join(t.wide) + join(t.short)).not.toMatch(/\d|낮은 편/);
  });
});
