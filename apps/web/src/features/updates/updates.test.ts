// 작업 0575 — 업데이트 내역 목록 데이터 · 꼬리표 판단 · 사이트맵 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 요구(prd): 목록은 데이터 파일 하나 · 인계서 목록 그대로(12월 15일 ~ 12월 3일 · 최근이 위 · 글을 바꾸거나 더하지 않음) · 꼬리표 네 종류 · 새 페이지 · 새 기능은 강조색 · 나머지는 보조 글자색 · 사이트맵에 /updates
//
// builder 가 만들 것 (이름 · 모양은 test 가 정함)
//   features/updates/updates.ts
//     export const UPDATE_KINDS = ["새 페이지", "새 기능", "개선", "수정"] as const;
//     export type UpdateKind = (typeof UPDATE_KINDS)[number];
//     export type UpdateItem = { kind: UpdateKind; text: string };
//     export type UpdateDay = { date: string; items: UpdateItem[] };   // date = "12월 15일" 처럼 화면에 그대로 쓰는 글
//     export const UPDATES: UpdateDay[];                                  // 최근이 위 (12월 15일 → 12월 3일)
//   features/updates/updates-view.ts
//     export const UPDATES_HREF = "/updates";
//     export const UPDATES_LABEL = "업데이트 내역";                       // 푸터 링크 이름 · 페이지 제목
//     export function kindTone(kind: UpdateKind): "accent" | "muted";      // 새 페이지 · 새 기능 = accent · 개선 · 수정 = muted
//     export function sortUpdates(days: UpdateDay[]): UpdateDay[];         // 최근이 위로 · 받은 배열을 바꾸지 않음 · date 의 "N월 M일" 로 비교
//   shared/site.ts: PUBLIC_PAGES 에 "/updates"
import { describe, expect, it } from "vitest";
import { PUBLIC_PAGES } from "../../shared/site";
import { UPDATE_KINDS, UPDATES, type UpdateDay } from "./updates";
import { UPDATES_HREF, UPDATES_LABEL, kindTone, sortUpdates } from "./updates-view";

/** 인계서 목록 그대로 — 글을 바꾸거나 더하지 않음 */
const EXPECTED: [string, [string, string][]][] = [
  ["12월 15일", [["개선", "직구 계산기 결과에 면세 한도까지 남은 금액과 다음에 볼 링크를 더했습니다"], ["수정", "아주 큰 금액에서 합계 숫자 끝이 잘리던 문제를 고쳤습니다"]]],
  ["12월 14일", [["새 페이지", "예산 50만 · 100만 · 200만 · 300만 원으로 갈 수 있는 여행지 페이지"]]],
  ["12월 12일", [["개선", "홈 첫 화면 제목과 설명을 정리했습니다"]]],
  [
    "12월 11일",
    [
      ["새 기능", "항공권 · 예산 여행지에 후쿠오카 · 홍콩 · 타이베이 · 상하이를 더했습니다 (파리 · 쿠알라룸푸르 제외)"],
      ["개선", "홈 추천 도시를 타이베이 · 나트랑으로 바꿨습니다"],
      ["수정", "예산 여행지에 대만이 나오지 않던 문제를 고쳤습니다"],
    ],
  ],
  [
    "12월 10일",
    [
      ["새 페이지", "예산으로 갈 수 있는 여행지 순위"],
      ["새 기능", "달러 환율과 함께 보는 경제 지표"],
      ["새 기능", "대만 물가 수준 추가"],
      ["개선", "다른 나라 통화 둘러보기 표가 늘 보이도록 했습니다"],
    ],
  ],
  ["12월 9일", [["새 기능", "베트남 동 · 필리핀 페소 · 대만 달러 환율 추가"]]],
  ["12월 8일", [["개선", "휴대폰에서 항공권 · 환율 그래프를 보기 쉽게 정리했습니다"], ["수정", "접는 폰처럼 아주 좁은 화면에서 내용이 넘치던 문제를 고쳤습니다"]]],
  ["12월 6일", [["새 기능", "모든 페이지에 맨 위로 가는 버튼"], ["개선", "통화 상세에서 다른 통화를 고르는 창과 검색창을 바꿨습니다"], ["개선", "홈 국제항공료 막대 · 휴대폰 화면 글을 정리했습니다"]]],
  ["12월 5일", [["새 페이지", "통화별 여행 물가"]]],
  ["12월 4일", [["수정", "동남아 일부 도시의 항공권 가격이 비어 있던 문제를 고쳤습니다"], ["개선", "화면 낭독기 · 키보드로 쓰기 편하게 다듬었습니다"]]],
  ["12월 3일", [["새 기능", "12월 동남아 추천 · 동남아 8곳 항공권 가격 · 출발일 달력의 가장 싼 날 3일"]]],
];

const dayNum = (d: string) => {
  const m = /^(\d+)월 (\d+)일$/.exec(d);
  return m ? Number(m[1]) * 100 + Number(m[2]) : NaN;
};

describe("UPDATES — 인계서 목록 그대로", () => {
  it("날짜 11개 · 줄 21개", () => {
    expect(UPDATES).toHaveLength(11);
    expect(UPDATES.flatMap((d) => d.items)).toHaveLength(21);
  });

  it("날짜 · 꼬리표 · 문장이 인계서와 한 글자도 다르지 않음 (순서 포함)", () => {
    expect(UPDATES.map((d) => [d.date, d.items.map((i) => [i.kind, i.text])])).toEqual(EXPECTED);
  });

  it("최근이 위 — 날짜가 '12월 15일' 모양이고 아래로 갈수록 이름", () => {
    const nums = UPDATES.map((d) => dayNum(d.date));
    expect(nums.every(Number.isFinite)).toBe(true);
    expect(nums).toEqual([...nums].sort((a, b) => b - a));
    expect(new Set(nums).size).toBe(nums.length);
  });

  it("꼬리표는 네 종류만 · 모두 한 번 이상 씀", () => {
    expect([...UPDATE_KINDS]).toEqual(["새 페이지", "새 기능", "개선", "수정"]);
    const used = UPDATES.flatMap((d) => d.items.map((i) => i.kind));
    expect(used.every((k) => (UPDATE_KINDS as readonly string[]).includes(k))).toBe(true);
    const count = (k: string) => used.filter((u) => u === k).length;
    expect([count("새 페이지"), count("새 기능"), count("개선"), count("수정")]).toEqual([3, 6, 8, 4]);
  });

  it("날짜마다 줄이 하나 이상 · 글은 비어 있지 않고 앞뒤 공백 없음", () => {
    for (const d of UPDATES) {
      expect(d.items.length, d.date).toBeGreaterThan(0);
      for (const i of d.items) expect(i.text, i.text).toBe(i.text.trim());
    }
  });
});

describe("kindTone — 꼬리표 색 판단", () => {
  it("새 페이지 · 새 기능은 강조(accent) · 개선 · 수정은 보조(muted)", () => {
    expect(kindTone("새 페이지")).toBe("accent");
    expect(kindTone("새 기능")).toBe("accent");
    expect(kindTone("개선")).toBe("muted");
    expect(kindTone("수정")).toBe("muted");
  });
});

describe("sortUpdates — 최근이 위", () => {
  const day = (date: string): UpdateDay => ({ date, items: [{ kind: "개선", text: date }] });
  it("뒤섞여 들어와도 최근이 위", () => {
    const out = sortUpdates([day("12월 4일"), day("12월 15일"), day("12월 9일"), day("12월 10일")]);
    expect(out.map((d) => d.date)).toEqual(["12월 15일", "12월 10일", "12월 9일", "12월 4일"]);
  });
  it("자릿수가 달라도 숫자로 비교('12월 9일' 이 '12월 15일' 보다 아래)", () => {
    expect(sortUpdates([day("12월 9일"), day("12월 15일")]).map((d) => d.date)).toEqual(["12월 15일", "12월 9일"]);
  });
  it("받은 배열을 바꾸지 않음 · 목록 데이터는 이미 정렬돼 있어 그대로", () => {
    const input = [day("12월 4일"), day("12월 15일")];
    sortUpdates(input);
    expect(input.map((d) => d.date)).toEqual(["12월 4일", "12월 15일"]);
    expect(sortUpdates(UPDATES)).toEqual(UPDATES);
  });
});

describe("이름 · 주소 · 사이트맵", () => {
  it("푸터 링크 · 페이지 제목 이름 '업데이트 내역' · 주소 /updates", () => {
    expect(UPDATES_LABEL).toBe("업데이트 내역");
    expect(UPDATES_HREF).toBe("/updates");
  });
  it("PUBLIC_PAGES(사이트맵)에 /updates · 기존 페이지는 그대로", () => {
    expect(PUBLIC_PAGES).toContain("/updates");
    for (const p of ["/", "/currencies", "/prices", "/flights", "/calc", "/budget", "/about"]) expect(PUBLIC_PAGES).toContain(p);
    expect(PUBLIC_PAGES).not.toContain("/design");
  });
});
