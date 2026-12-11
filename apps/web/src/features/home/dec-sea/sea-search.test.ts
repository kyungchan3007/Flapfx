// 작업 0437 — 동남아 도시 전부 검색 · 12월 항공권 칸 · 정보 없음 안내 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
import type { AirfareCalendar } from "@hav/shared/airfare";
import { type DestinationHit, searchDestinations } from "@/shared/trip/destination-search";
import { TRAVEL_CITIES, TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { describe, expect, it } from "vitest";
import { SEA_COPY } from "./sea-copy";
import { SEA_DECK, isSeaHit, seaHits } from "./sea-deck";
import { seaAirport } from "./sea-places";
import { fareText, missingLine, seaFare } from "./sea-view";

const COUNTRIES = ["SGP", "THA", "VNM", "MYS", "IDN", "PHL", "KHM", "LAO"];
const CITIES = COUNTRIES.flatMap((c) => TRAVEL_CITIES[c].map((city) => [c, city] as const));
const hit = (country: string, city: string): DestinationHit => ({ country, city, label: `${TRAVEL_COUNTRIES[country].name} ${city}` });
const names = (hits: DestinationHit[]) => hits.map((h) => h.city).sort();

describe("검색 — 동남아 8개 나라 21곳", () => {
  it("도시 목록은 21곳 (작업서)", () => {
    expect(CITIES).toHaveLength(21);
  });
  it("21곳 모두 통과 · 도시 이름으로 찾힘", () => {
    for (const [c, city] of CITIES) {
      expect(isSeaHit(hit(c, city)), city).toBe(true);
      expect(seaHits(city).map((h) => h.city), city).toContain(city);
    }
  });
  it("동남아 밖은 통과 못 함", () => {
    for (const [c, city] of [["JPN", "도쿄"], ["HKG", "홍콩"], ["IND", "뉴델리"], ["FRA", "파리"]]) expect(isSeaHit(hit(c, city)), city).toBe(false);
    expect(seaHits("도쿄")).toEqual([]);
  });
  it('"동남아" → 21곳 전부 (앞뒤 빈칸 무시)', () => {
    expect(names(seaHits("동남아"))).toEqual(CITIES.map(([, c]) => c).sort());
    expect(seaHits(" 동남아 ")).toHaveLength(21);
  });
  it("나라 이름 → 그 나라 도시 · 빈 글 → 없음 · 순서는 공통 검색과 같음", () => {
    expect(names(seaHits("캄보디아"))).toEqual(["씨엠립", "프놈펜"]);
    expect(seaHits("")).toEqual([]);
    expect(seaHits("   ")).toEqual([]);
    expect(seaHits("바")).toEqual(searchDestinations("바", Number.MAX_SAFE_INTEGER).filter(isSeaHit));
  });
});

describe("공항 코드 — 확실한 17곳만", () => {
  const CODES: Record<string, string> = { 방콕: "BKK", 치앙마이: "CNX", 푸껫: "HKT", 다낭: "DAD", 하노이: "HAN", 호찌민: "SGN", 나트랑: "CXR", 푸꾸옥: "PQC", 쿠알라룸푸르: "KUL", 코타키나발루: "BKI", 발리: "DPS", 자카르타: "CGK", 세부: "CEB", 마닐라: "MNL", 싱가포르: "SIN", 비엔티안: "VTE", 루앙프라방: "LPQ" };
  it("표 그대로", () => {
    for (const [city, code] of Object.entries(CODES)) expect(seaAirport(city), city).toBe(code);
  });
  it("파타야 · 보라카이 · 씨엠립 · 프놈펜은 비움(지어내지 않음)", () => {
    for (const city of ["파타야", "보라카이", "씨엠립", "프놈펜"]) expect(seaAirport(city), city).toBeNull();
  });
});

describe("고른 뒤 — 엽서는 새로 만들지 않고 같은 나라 엽서를 앞으로", () => {
  it("엽서 여섯 도시는 자기 엽서", () => {
    for (const [c, city, id] of [["THA", "방콕", "BKK"], ["VNM", "다낭", "DAD"], ["IDN", "발리", "DPS"], ["VNM", "나트랑", "CXR"], ["PHL", "세부", "CEB"], ["SGP", "싱가포르", "SIN"]]) expect(SEA_DECK.idOf(hit(c, city)), city).toBe(id);
  });
  it("엽서 없는 도시 → 같은 나라 엽서", () => {
    for (const [c, city, id] of [["THA", "치앙마이", "BKK"], ["THA", "파타야", "BKK"], ["VNM", "하노이", "DAD"], ["IDN", "자카르타", "DPS"], ["PHL", "보라카이", "CEB"]]) expect(SEA_DECK.idOf(hit(c, city)), city).toBe(id);
  });
  it('같은 나라 엽서가 없으면(말레이시아 · 캄보디아 · 라오스) ""', () => {
    for (const [c, city] of [["MYS", "쿠알라룸푸르"], ["MYS", "코타키나발루"], ["KHM", "씨엠립"], ["KHM", "프놈펜"], ["LAO", "비엔티안"], ["LAO", "루앙프라방"]]) expect(SEA_DECK.idOf(hit(c, city)), city).toBe("");
  });
  it("덱 처음 순서 — 쿠알라룸푸르 자리에 나트랑 (작업 0547)", () => {
    expect(SEA_DECK.start).toEqual(["BKK", "DAD", "CEB", "DPS", "CXR", "SIN"]);
  });
  it("저장해 둔 21곳도 덱이 받음", () => {
    for (const [c, city] of CITIES) expect(SEA_DECK.accepts(hit(c, city)), city).toBe(true);
  });
});

const cal = (days: [string, number][], airport = "BKK"): AirfareCalendar => ({
  fetchedOn: "2026-12-02",
  cities: [{ id: airport, city: "방콕", airport, fetchedOn: "2026-12-02", days: days.map(([depart, price]) => ({ depart, return: depart, price })) }],
});

describe("12월 항공권 — 그 공항의 12월 출발 중 오늘 이후 최저 왕복", () => {
  const days: [string, number][] = [["2026-11-30", 100000], ["2026-12-01", 200000], ["2026-12-03", 446000], ["2026-12-09", 512000], ["2027-01-02", 90000]];
  it("지난 날 · 11월 · 1월은 빼고 최저 · 당일 포함", () => {
    expect(seaFare(cal(days), "BKK", "2026-12-03")).toEqual({ price: 446000, depart: "2026-12-03" });
    expect(seaFare(cal(days), "BKK", "2026-12-04")).toEqual({ price: 512000, depart: "2026-12-09" });
    expect(seaFare(cal(days), "BKK", "2026-11-20")).toEqual({ price: 200000, depart: "2026-12-01" });
  });
  it("값이 없으면 null — 자료 없음 · 다른 공항 · 공항 코드 없음 · 남은 12월 출발 없음", () => {
    expect(seaFare(null, "BKK", "2026-12-03")).toBeNull();
    expect(seaFare({ fetchedOn: null, cities: [] }, "BKK", "2026-12-03")).toBeNull();
    expect(seaFare(cal(days), "CNX", "2026-12-03")).toBeNull();
    expect(seaFare(cal(days), null, "2026-12-03")).toBeNull();
    expect(seaFare(cal(days), "BKK", "2026-12-10")).toBeNull();
  });
  it("12월은 오늘이 속한 해 · 같은 날 값이 여럿이면 최저", () => {
    expect(seaFare(cal([["2026-12-05", 300000], ["2027-12-05", 400000]]), "BKK", "2027-01-10")).toEqual({ price: 400000, depart: "2027-12-05" });
    expect(seaFare(cal([["2026-12-05", 330000], ["2026-12-05", 310000]]), "BKK", "2026-12-01")).toEqual({ price: 310000, depart: "2026-12-05" });
  });
  it("글 — 만원 한 자리 · 출발일 · 낭독 한 묶음", () => {
    expect(fareText({ price: 446327, depart: "2026-12-03" })).toEqual({ value: "44.6만원", date: "12/3 출발", spoken: "12월 항공권 44.6만원, 12월 3일 출발" });
    expect(fareText({ price: 95400, depart: "2026-12-09" })?.value).toBe("9.5만원");
    expect(fareText(null)).toBeNull();
  });
});

describe("정보 없음 안내 — 없는 것 이름만 한 줄", () => {
  const line = (rate: boolean, price: boolean, fare: boolean) => missingLine({ rate, price, fare });
  it("다 있으면 없음", () => {
    expect(line(true, true, true)).toBeNull();
  });
  it("조합마다 (환율 · 물가 · 항공권 가격 순서 · 조사)", () => {
    expect(line(false, true, true)).toBe("환율이 확인되지 않습니다.");
    expect(line(true, false, true)).toBe("물가가 확인되지 않습니다.");
    expect(line(true, true, false)).toBe("항공권 가격이 확인되지 않습니다.");
    expect(line(false, true, false)).toBe("환율 · 항공권 가격이 확인되지 않습니다.");
    expect(line(false, false, true)).toBe("환율 · 물가가 확인되지 않습니다.");
    expect(line(true, false, false)).toBe("물가 · 항공권 가격이 확인되지 않습니다.");
    expect(line(false, false, false)).toBe("환율 · 물가 · 항공권 가격이 확인되지 않습니다.");
  });
});

describe("문구", () => {
  it("입력칸 아래 안내 · 안내판 제목", () => {
    expect(SEA_COPY.hint).toBe("동남아 도시 항공권, 나라별 환율 · 물가까지");
    expect(SEA_COPY.boardTitle.join(" ")).toContain("대부분 물가가 절반");
    expect(JSON.stringify(SEA_COPY)).not.toMatch(/21개|물가는 한국의 절반|여섯 도시 환율과 물가를 한 번에/);
  });
});
