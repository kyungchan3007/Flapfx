// 작업 0471 (WCAG 2.5.3) — 보이는 글을 앞에 그대로 · 자세한 뜻은 뒤에 " · " · 없는 부분은 뺌
import { describe, expect, it } from "vitest";
import { spokenName } from "./spoken-name";

describe("spokenName", () => {
  it("보이는 글은 공백 한 칸 · 뜻은 ' · ' 로", () => {
    expect(spokenName(["1", "12/9(수)", "28.2만"], "1위 12월 9일 출발 281,745원")).toBe("1 12/9(수) 28.2만 · 1위 12월 9일 출발 281,745원");
    expect(spokenName(["오늘", "4"], "뜻", "가장 저렴한 날")).toBe("오늘 4 · 뜻 · 가장 저렴한 날");
  });
  it("없는 값 · 빈 글은 빼고 구분 글자가 겹치지 않음", () => {
    expect(spokenName([" 도쿄 ", null, "", undefined], null, "  ", " 일본 ")).toBe("도쿄 · 일본");
    expect(spokenName(["도쿄"])).toBe("도쿄");
    expect(spokenName([], "일본")).toBe("일본");
    expect(spokenName([])).toBe("");
  });
});
