// 작업 0537 (#738) — 예산 순위: 합계 · 남음 · 모자람 · 예산 안 · 밖 · 순서 · 숨김 · 뺌 · 금액 표기
import { describe, expect, it } from "vitest";
import { PUBLIC_PAGES } from "@/shared/site";
import { CALENDAR, LEVELS, city } from "./budget.fixture";
import { manText, rankBudget } from "./budget-rank";

const rank = (budget = 1_000_000, daily = 100_000, calendar = CALENDAR, levels = LEVELS) => rankBudget({ calendar, levels, budget, daily });
const row = (name: string, budget?: number, daily?: number) => rank(budget, daily).rows.find((r) => r.city === name)!;
const names = (rows: { city: string }[]) => rows.map((r) => r.city);

describe("금액 표기", () => {
  it("만 · 천 원 · 천 원 단위 반올림 (시안)", () => {
    expect([664_000, 680_000, 1_001_000, 1_000, 2_353_000, 0].map(manText)).toEqual(["66만 4천원", "68만원", "100만 1천원", "1천원", "235만 3천원", "0원"]);
    expect(manText(664_499)).toBe("66만 4천원");
    expect(manText(669_600)).toBe("67만원");
  });
});

describe("합계 · 순서", () => {
  it("합계 = 항공권 최저가(천 원 반올림) + 하루 × 물가 × 7일 · 싼 순", () => {
    const r = rank();
    expect(names(r.rows)).toEqual(["하노이", "다낭", "방콕", "타이베이", "도쿄", "쿠알라룸푸르", "뉴욕"]);
    expect(r.rows[0]).toMatchObject({ city: "하노이", nation: "베트남", flag: "VN", air: 342_000, stay: 322_000, total: 664_000, totalText: "66만 4천원" });
    expect(row("도쿄")).toMatchObject({ air: 231_000, stay: 770_000, total: 1_001_000 });
  });
  it("하루 쓰는 돈이 바뀌면 체류비만 바뀜 (하루 값 천 원 반올림 뒤 7일)", () => {
    expect(row("하노이", 1_000_000, 150_000)).toMatchObject({ air: 342_000, stay: 483_000, total: 825_000 });
  });
  it("합계가 같으면 도시 이름 가나다순", () => {
    const calendar = { ...CALENDAR, cities: [city("HAN", "하노이", 300_000), city("DAD", "다낭", 300_000)] };
    expect(names(rank(1_000_000, 100_000, calendar).rows)).toEqual(["다낭", "하노이"]);
  });
});

describe("예산 안 · 밖", () => {
  it("안은 1부터 순위 · 남음 / 밖은 순위 없음 · 모자람", () => {
    const r = rank();
    expect(r.within).toBe(4);
    expect(r.rows.map((x) => x.rank)).toEqual([1, 2, 3, 4, null, null, null]);
    expect(r.rows.map((x) => x.over)).toEqual([false, false, false, false, true, true, true]);
    expect(row("하노이").rest).toBe("33만 6천원 남음");
    expect(row("도쿄").rest).toBe("1천원 모자람");
    expect(row("뉴욕").rest).toBe("135만 3천원 모자람");
  });
  it("합계가 예산과 같으면 안", () => {
    expect(row("하노이", 664_000)).toMatchObject({ over: false, rank: 1, rest: "0원 남음" });
  });
  it("예산 칩 값마다", () => {
    expect([500_000, 1_000_000, 2_000_000, 3_000_000].map((b) => rank(b).within)).toEqual([0, 4, 6, 7]);
  });
  it("막대: 항공권 · 체류비 폭과 예산 선이 한 눈금(%)", () => {
    for (const budget of [500_000, 1_000_000, 3_000_000]) {
      const r = rank(budget);
      const max = Math.max(budget, 2_353_000);
      expect(r.line).toBeCloseTo((budget / max) * 100, 3);
      for (const x of r.rows) {
        expect(x.airShare).toBeCloseTo((x.air / max) * 100, 3);
        expect(x.stayShare).toBeCloseTo((x.stay / max) * 100, 3);
      }
    }
  });
  it("막대 값이 글로 읽힘", () => {
    expect(row("하노이").label).toMatch(/하노이.*항공권 342,000원.*체류비 322,000원.*합계 664,000원/);
  });
});

describe("요약 · 제목 · 기준일", () => {
  it("제목은 예산 · N곳 · 두 줄", () => {
    const r = rank();
    expect(r.title).toBe("100만 원이면 어디로");
    expect(r.summary).toEqual({ count: "4곳", lines: ["7곳 중 예산 안", "1위 하노이 66만 4천원"] });
    expect(rank(2_000_000).title).toBe("200만 원이면 어디로");
  });
  it("예산 안이 하나도 없으면 0곳 · 두 줄 그대로 · 가장 싼 곳을 보임", () => {
    const { summary } = rank(500_000);
    expect(summary.count).toBe("0곳");
    expect(summary.lines).toHaveLength(2);
    expect(summary.lines[1]).toMatch(/하노이.*66만 4천원/);
    expect(summary.lines[1]).not.toContain("1위");
  });
  it("항공권 받은 날 — 보이는 도시들이 같은 날이면 그날", () => {
    expect(rank().dateLine).toBe("항공권 12월 9일 기준 · 체류비는 어림값");
  });
  it("도시마다 받은 날이 다르면 가장 이른 날 ~ 가장 늦은 날 (trace 5번)", () => {
    const on = (name: string, fetchedOn: string) => ({ ...CALENDAR, cities: CALENDAR.cities.map((c) => (c.city === name ? { ...c, fetchedOn } : c)) });
    expect(rank(1_000_000, 100_000, on("다낭", "2026-12-01")).dateLine).toBe("항공권 12.1 ~ 12.9 받은 값 · 체류비는 어림값");
    expect(rank(1_000_000, 100_000, on("뉴욕", "2026-12-10")).dateLine).toBe("항공권 12.9 ~ 12.10 받은 값 · 체류비는 어림값");
  });
  it("360 미만에서 쓰는 짧은 문구 — 같은 날 · 다른 날 (trace 6번)", () => {
    expect(rank().dateShort).toBe("항공권 12.9 기준 · 체류비 어림");
    const calendar = { ...CALENDAR, cities: CALENDAR.cities.map((c) => (c.city === "다낭" ? { ...c, fetchedOn: "2026-12-01" } : c)) };
    expect(rank(1_000_000, 100_000, calendar).dateShort).toBe("항공권 12.1~12.9 · 체류비 어림");
  });
  it("받지 못하면 요약 카드는 빈 값 (안내 글은 본문에만)", () => {
    expect(rankBudget({ calendar: null, levels: LEVELS, budget: 1_000_000, daily: 100_000 }).summary).toEqual({ count: "–", lines: ["", ""] });
  });
  it("화면에 없는 도시(뺌 · 숨김)의 받은 날은 넣지 않음", () => {
    const calendar = { ...CALENDAR, cities: CALENDAR.cities.map((c) => (c.city === "파리" || c.city === "오사카" ? { ...c, fetchedOn: "2026-11-02" } : c)) };
    expect(rank(1_000_000, 100_000, calendar).dateLine).toBe("항공권 12월 9일 기준 · 체류비는 어림값");
  });
});

// 작업 0560 — 첫 문장 answer: "M월 D일 기준 N만원으로 갈 수 있는 곳 K곳" · 날짜는 항공권 받은 날 · 자료가 없으면 null
describe("첫 문장", () => {
  it("기준 날짜 · 금액 · 갈 수 있는 곳 수를 한 문장으로", () => {
    expect(rank().answer).toBe("12월 9일 기준 100만원으로 갈 수 있는 곳 4곳");
    expect([500_000, 2_000_000, 3_000_000].map((b) => rank(b).answer)).toEqual(["12월 9일 기준 50만원으로 갈 수 있는 곳 0곳", "12월 9일 기준 200만원으로 갈 수 있는 곳 6곳", "12월 9일 기준 300만원으로 갈 수 있는 곳 7곳"]);
  });
  it("직접 넣은 금액도 같은 꼴", () => {
    expect(rank(664_000).answer).toBe("12월 9일 기준 66만 4천원으로 갈 수 있는 곳 1곳");
  });
  it("도시마다 받은 날이 다르면 가장 늦은 날", () => {
    const on = (name: string, fetchedOn: string) => ({ ...CALENDAR, cities: CALENDAR.cities.map((c) => (c.city === name ? { ...c, fetchedOn } : c)) });
    expect(rank(1_000_000, 100_000, on("다낭", "2026-12-01")).answer).toBe("12월 9일 기준 100만원으로 갈 수 있는 곳 4곳");
    expect(rank(1_000_000, 100_000, on("뉴욕", "2026-12-10")).answer).toBe("12월 10일 기준 100만원으로 갈 수 있는 곳 4곳");
  });
  it("항공권 · 물가를 못 받았거나 받은 날이 없으면 문장 없음", () => {
    for (const input of [{ calendar: null, levels: LEVELS }, { calendar: CALENDAR, levels: null }, { calendar: { fetchedOn: null, cities: [] }, levels: LEVELS }, { calendar: CALENDAR, levels: { ...LEVELS, rows: [] } }]) {
      expect(rankBudget({ ...input, budget: 1_000_000, daily: 100_000 }).answer).toBeNull();
    }
  });
});

describe("자료가 없는 곳", () => {
  it("항공권을 못 받은 도시는 숨김 · M 에도 안 듦 (AIR-01)", () => {
    const r = rank();
    expect(names(r.rows)).not.toContain("오사카");
    expect(r.skipped).not.toContain("오사카");
  });
  it("물가 자료가 없는 나라의 도시는 순위에서 빼고 이름을 알림 (TRV-02)", () => {
    const r = rank();
    expect(names(r.rows)).not.toContain("파리");
    expect(r.skipped).toEqual(["파리"]);
    const noTaiwan = rank(1_000_000, 100_000, CALENDAR, { ...LEVELS, rows: LEVELS.rows.filter((x) => x.country !== "TWN") });
    expect([...noTaiwan.skipped].sort()).toEqual(["타이베이", "파리"]);
    expect(noTaiwan.summary.lines[0]).toBe("6곳 중 예산 안");
  });
  it("IMF 물가를 쓰는 곳만 imf 표시", () => {
    expect(rank().rows.filter((r) => r.imf).map((r) => r.city)).toEqual(["타이베이"]);
  });
  it("항공권 · 물가를 못 받으면 failed · 숫자를 만들지 않음", () => {
    for (const input of [{ calendar: null, levels: LEVELS }, { calendar: CALENDAR, levels: null }, { calendar: { fetchedOn: null, cities: [] }, levels: LEVELS }]) {
      const r = rankBudget({ ...input, budget: 1_000_000, daily: 100_000 });
      expect(r.failed).toBe(true);
      expect(r.rows).toEqual([]);
      expect(JSON.stringify([r.summary, r.dateLine])).not.toMatch(/\d+만|\d+천원|NaN|null월/);
    }
    expect(rank().failed).toBe(false);
  });
});

describe("검색", () => {
  it("/budget 은 sitemap 에 들어감", () => {
    expect(PUBLIC_PAGES).toContain("/budget");
  });
});
