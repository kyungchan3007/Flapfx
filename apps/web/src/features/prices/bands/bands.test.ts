import type { TravelRow } from "@hav/shared/travel";
import { describe, expect, it } from "vitest";
import { type PriceBand, bandsView } from "./bands";

const row = (country: string, relative: number, region: string) => ({ country, relative, region }) as unknown as TravelRow;
const BANDS: PriceBand[] = [
  { id: "cheap", label: "싼 편", rows: [row("VNM", 0.5, "asia")] },
  { id: "pricey", label: "비싼 편", rows: [row("CHE", 4, "europe")] },
];

describe("물가 묶음 계산 (작업 0125)", () => {
  it("막대는 가장 비싼 나라가 끝 · 한국 선 위치", () => {
    const v = bandsView(BANDS, "all");
    expect(v.barWidth(4)).toBe(100);
    expect(v.koreaAt).toBe(25);
  });
  it("비싼 나라가 2 아래면 2 기준", () => {
    expect(bandsView([BANDS[0]], "all").koreaAt).toBe(50);
  });
  it("고른 지역에 나라가 없는 묶음은 뺌", () => {
    expect(bandsView(BANDS, "asia").shown.map((b) => b.id)).toEqual(["cheap"]);
  });
});

// 작업 0212 — 나라 줄 판정 알약에 "환율" 을 붙여 물가(구간 제목)와 구분
import { rateBadgeText } from "./bands";

describe("rateBadgeText — '환율 하위 3% · 낮음' (작업 0212)", () => {
  it("90일 백분위 글 앞에 '환율' · 백분위가 없으면 '환율 낮음'", () => {
    expect(rateBadgeText("cheap", 0.03)).toBe("환율 하위 3% · 낮음");
    expect(rateBadgeText("expensive", 0.9)).toBe("환율 상위 10% · 높음");
    expect(rateBadgeText("normal", null)).toBe("환율 보통");
  });
});

// 작업 0619 — 접혀서 가려지는 나라 (첫 HTML 에 링크만 남김)
import { foldedRows, shownRows } from "./bands";

describe("foldedRows", () => {
  const list = ["VNM", "IND", "THA", "IDN"];
  it("접혀 있으면 보이는 줄 뒤의 나머지 · 보이는 줄과 합치면 전부", () => {
    expect(foldedRows(list, false, 2)).toEqual(["THA", "IDN"]);
    expect([...shownRows(list, false, 2), ...foldedRows(list, false, 2)]).toEqual(list);
  });
  it("펼쳤거나 나라가 적으면 없음", () => {
    expect(foldedRows(list, true, 2)).toEqual([]);
    expect(foldedRows(["VNM"], false, 2)).toEqual([]);
  });
});
