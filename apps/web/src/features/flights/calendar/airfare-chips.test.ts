// 작업 0437 PR 2 — 도시 칩 한 줄 + 더보기 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
import { describe, expect, it } from "vitest";
import { chipLayout, fitCount, moreLabel, sizedLayout } from "./airfare-chips";
import { AIRPORT_FLAG } from "./airfare-view";

// 작업 0547 — 수집 18곳: 줄 후보 11곳(새 4곳 포함) · 동남아 묶음 7곳 (받은 순서 그대로)
const BASE = ["NRT", "KIX", "FUK", "HKG", "BKK", "TPE", "PVG", "DAD", "SIN", "JFK", "LHR"];
const SEA = ["CXR", "HAN", "SGN", "CEB", "DPS", "CNX", "HKT"];
const ALL = ["NRT", "KIX", "FUK", "HKG", "BKK", "TPE", "PVG", "DAD", "SIN", "CXR", "HAN", "SGN", "JFK", "CEB", "DPS", "CNX", "HKT", "LHR"];

describe("fitCount — 온전히 들어가는 칩만 (반쯤 잘린 칩 없음)", () => {
  const W = [100, 100, 100, 100];
  it("새 도시가 없고 다 들어가면 전부 (단추 자리를 빼지 않음 · 경계 포함)", () => {
    expect(fitCount(W, 424, 90, 8, 0)).toBe(4);
  });
  it("다 못 들어가면 단추와 틈을 뺀 자리에 온전한 칩만", () => {
    expect(fitCount(W, 423, 90, 8, 0)).toBe(3);
    // 칩 2개 208 + 틈 8 + 단추 90 = 306
    expect(fitCount(W, 306, 90, 8, 0)).toBe(2);
    expect(fitCount(W, 305, 90, 8, 0)).toBe(1);
  });
  it("판으로 갈 새 도시가 있으면 다 들어가도 단추 자리를 뺌", () => {
    expect(fitCount(W, 424, 90, 8, 8)).toBe(3);
    expect(fitCount(W, 522, 90, 8, 8)).toBe(4);
  });
  it("아무것도 안 들어가면 0", () => {
    expect(fitCount(W, 50, 90, 8, 8)).toBe(0);
  });
});

// 작업 0615 — 고른 순서(picked)가 줄 앞에 남음 (전의 "줄 마지막 칸 대신" 규칙을 바꿈)
describe("chipLayout — 줄 · 판 두 묶음", () => {
  it("고른 것이 없으면 처음 도시 앞에서부터 · 나머지는 '다른 도시' · 동남아 추가 도시는 '동남아'", () => {
    expect(chipLayout(ALL, 3, [])).toEqual({ row: ["NRT", "KIX", "FUK"], other: BASE.slice(3), sea: SEA });
  });
  it("자리가 남아도 고르지 않은 동남아 도시는 줄에 오지 않음", () => {
    expect(chipLayout(ALL, 14, [])).toEqual({ row: BASE, other: [], sea: SEA });
  });
  it("받은 적 없는 도시는 어디에도 없음 (고른 순서에 있어도)", () => {
    const got = ["NRT", "KIX", "BKK", "CEB"];
    expect(chipLayout(got, 2, ["HKG"])).toEqual({ row: ["NRT", "KIX"], other: ["BKK"], sea: ["CEB"] });
    expect(chipLayout(BASE, BASE.length, [])).toEqual({ row: BASE, other: [], sea: [] });
  });
  it("고른 도시는 맨 앞 · 나머지는 한 칸씩 뒤로 · 밀려난 도시는 '다른 도시'에 받은 순서로", () => {
    expect(chipLayout(ALL, 3, ["HKG"])).toEqual({ row: ["HKG", "NRT", "KIX"], other: BASE.filter((a) => !["HKG", "NRT", "KIX"].includes(a)), sea: SEA });
  });
  it("먼저 고른 도시가 그 뒤에 남음 (홍콩 → 오사카)", () => {
    expect(chipLayout(ALL, 3, ["KIX", "HKG"]).row).toEqual(["KIX", "HKG", "NRT"]);
  });
  it("동남아 도시도 고르면 맨 앞 · 묶음에서는 빠짐 · 더보기 개수 = 줄에 없는 도시 수", () => {
    const l = chipLayout(ALL, 3, ["CNX"]);
    expect(l.row).toEqual(["CNX", "NRT", "KIX"]);
    expect(l.sea).toEqual(SEA.filter((a) => a !== "CNX"));
    expect(l.other.length + l.sea.length).toBe(ALL.length - l.row.length);
  });
  it("밀려난 동남아 도시는 '동남아'로 되돌아감", () => {
    const l = chipLayout(ALL, 2, ["KIX", "NRT", "CNX"]);
    expect(l.row).toEqual(["KIX", "NRT"]);
    expect(l.sea).toEqual(SEA);
    expect(l.other).not.toContain("CNX");
  });
});

describe("sizedLayout — 줄 순서의 칩 폭으로 칸 수를 다시 셈", () => {
  // 칩 100 · 더보기 90 · 틈 8: 3칸은 316 ≤ 422 − 98, 4칸은 424 라 안 들어감
  const sizes = (wide: Record<string, number> = {}, width = 422) => ({ chips: ALL.map((a) => wide[a] ?? 100), width, more: 90 });
  it("처음에는 처음 도시 앞에서부터", () => {
    expect(sizedLayout(ALL, sizes(), [], "NRT").row).toEqual(["NRT", "KIX", "FUK"]);
  });
  it("폭이 넓은 칩이 앞에 오면 줄의 칸 수가 줄어듦 · 밀려난 칩은 '다른 도시'", () => {
    const l = sizedLayout(ALL, sizes({ HKG: 200 }), ["HKG"], "HKG");
    expect(l.row).toEqual(["HKG", "NRT"]);
    expect(l.other).toContain("KIX");
  });
  it("처음 골라진 도시가 줄 밖이면 맨 앞 (동남아 · 처음 도시 모두)", () => {
    const sea = sizedLayout(ALL, sizes(), [], "CNX");
    expect(sea.row).toEqual(["CNX", "NRT", "KIX"]);
    expect(sea.sea).not.toContain("CNX");
    expect(sizedLayout(ALL, sizes(), [], "JFK").row).toEqual(["JFK", "NRT", "KIX"]);
  });
  it("고른 순서가 있어도 골라진 도시가 줄 밖이면 그 앞에", () => {
    expect(sizedLayout(ALL, sizes(), ["HKG"], "JFK").row).toEqual(["JFK", "HKG", "NRT"]);
  });
  it("좁아도 한 칸은 남고 그 칸은 고른 도시", () => {
    expect(sizedLayout(ALL, sizes({}, 50), ["HKG"], "HKG").row).toEqual(["HKG"]);
  });
});

describe("더보기 단추 글", () => {
  it("넓은 화면 · 좁은 화면 · 낭독기 이름", () => {
    expect(moreLabel(8, false)).toEqual({ text: "도시 8곳 더 ▼", name: "도시 8곳 더 보기" });
    expect(moreLabel(13, true)).toEqual({ text: "+13 ▼", name: "+13 · 도시 13곳 더 보기" }); // 작업 0471: 보이는 글로 시작
  });
});

describe("국기", () => {
  it("동남아 추가 7곳", () => {
    expect(SEA.map((a) => AIRPORT_FLAG[a])).toEqual(["VN", "VN", "VN", "PH", "ID", "TH", "TH"]);
  });
  it("새 4곳 — 후쿠오카 · 홍콩 · 타이베이 · 상하이 (작업 0547) · 수집 18곳 모두 국기가 있음", () => {
    expect(["FUK", "HKG", "TPE", "PVG"].map((a) => AIRPORT_FLAG[a])).toEqual(["JP", "HK", "TW", "CN"]);
    expect(ALL.filter((a) => !AIRPORT_FLAG[a])).toEqual([]);
  });
});

// e2e flights-chips "묶음 이름" 에서 옮김 (작업 0510)
describe("chipLayout — 받은 새 도시는 동남아 묶음에만", () => {
  it("일부만 받았어도 동남아 도시는 받은 순서로 sea 에 · 줄 · 다른 도시에는 없음", () => {
    const r = chipLayout([...BASE, "DPS", "HKT", "HAN"], 2, []);
    expect(r.sea).toEqual(["DPS", "HKT", "HAN"]);
    expect([...r.row, ...r.other].filter((a) => SEA.includes(a))).toEqual([]);
    expect(r.other.length).toBeGreaterThan(0);
  });
  it("쿠알라룸푸르는 동남아 묶음에서 뺌 (작업 0547)", () => {
    expect(chipLayout(["NRT", "KUL", "HKT"], 3, []).sea).toEqual(["HKT"]);
  });
});
