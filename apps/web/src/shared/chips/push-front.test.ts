// 작업 0615 — 고른 값을 칩 줄 맨 앞에 (통화 · 도시 칩 공통 · 테스트 먼저 · 구현 전에는 FAIL 이 정상)
import { describe, expect, it } from "vitest";
import { pushFront } from "./push-front";

describe("pushFront", () => {
  it("새 값은 맨 앞 · 나머지는 한 칸씩 뒤로", () => {
    expect(pushFront(["NRT", "KIX"], "HKG")).toEqual(["HKG", "NRT", "KIX"]);
    expect(pushFront([], "HKG")).toEqual(["HKG"]);
  });
  it("이미 있으면 그 자리에서 빼 맨 앞으로 (중복 없음)", () => {
    expect(pushFront(["HKG", "NRT", "KIX"], "KIX")).toEqual(["KIX", "HKG", "NRT"]);
  });
  it("맨 앞 값을 다시 넣으면 그대로", () => {
    expect(pushFront(["HKG", "NRT"], "HKG")).toEqual(["HKG", "NRT"]);
  });
  it("받은 목록을 바꾸지 않음", () => {
    const list = ["NRT", "KIX"];
    pushFront(list, "KIX");
    expect(list).toEqual(["NRT", "KIX"]);
  });
});
