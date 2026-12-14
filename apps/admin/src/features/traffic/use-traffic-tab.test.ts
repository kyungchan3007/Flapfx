// 작업 0520 — 유입 | 오류 탭: 주소 해시 · 키보드 이동 계산
import { describe, expect, it } from "vitest";
import { tabAfterKey, tabOfHash } from "./use-traffic-tab";

describe("tabOfHash", () => {
  it("#errors 면 오류 탭 · 그 밖은 유입", () => {
    expect(tabOfHash("#errors")).toBe("errors");
    for (const hash of ["", "#", "#traffic", "#other"]) expect(tabOfHash(hash)).toBe("traffic");
  });
});

describe("tabAfterKey", () => {
  it("좌우 화살표는 돌아감", () => {
    for (const key of ["ArrowLeft", "ArrowRight"]) {
      expect(tabAfterKey("traffic", key)).toBe("errors");
      expect(tabAfterKey("errors", key)).toBe("traffic");
    }
  });
  it("Home 은 처음 · End 는 끝", () => {
    expect(tabAfterKey("errors", "Home")).toBe("traffic");
    expect(tabAfterKey("traffic", "End")).toBe("errors");
  });
  it("다른 키는 null (Tab 은 브라우저에 맡김)", () => {
    for (const key of ["Tab", "Enter", "a", "ArrowDown"]) expect(tabAfterKey("traffic", key)).toBeNull();
  });
});
