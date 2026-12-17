// 작업 0170 — /calc(직구 계산) 결과 큰 문장 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// Figma 05 · SR-CALC-01 — "세금 없이 받습니다" / "관세 · 부가세 약 ○원이 붙습니다" · 환율을 못 받으면 "환율을 받지 못했습니다" · 기존 IMP-01 ~ 06 규칙 그대로
//
// builder 가 만들 것 — apps/web/src/features/import-calc/calculator/calc-copy.ts
//   calcHeadline(result: CalcResult | null, input: Pick<CalcInput, "currency" | "price">): string
//     - result 가 null(입력 전) → "물건 값을 넣어 보세요"
//     - result.ok 가 아니고 field 가 "rate" → "환율을 받지 못했습니다" · 다른 field 는 "입력한 값을 확인해 주세요" (작업 0463 · 이유는 칸 아래 · 결과 카드)
//     - ok · 한도 안(over false) → `${금액} 물건, 세금 없이 받습니다` — 금액 = currencySymbol(통화) + 입력한 물건 값(쉼표) → "$180" · "¥20,000" · 기호가 없는 통화는 코드 + 공백 ("THB 5,000")
//     - ok · 한도 넘음 · 관세율을 넣음(tax.duty · tax.vat 가 숫자) → `세금 약 ${shortWon(duty + vat)} 원이 붙습니다` · 1만 미만은 숫자에 '원'을 붙임 (작업 0464)
//     - ok · 한도 넘음 · 관세율 비움(duty · vat null) → "관세율을 넣어 보세요" (작업 0296: "한도 초과" 뺌 · 금액을 지어내지 않음)
import { describe, expect, it } from "vitest";
import { calc } from "./calc";
import { calcHeadline, shortWon } from "./calc-copy";

const RATES = { USD: { baseRate: 1400, unit: 1 }, JPY: { baseRate: 900, unit: 100 }, THB: { baseRate: 40, unit: 1 }, EUR: { baseRate: 1500, unit: 1 } };
const base = { currency: "USD", price: "", shipping: "", dutyRate: "", route: "us-list" as const };

describe("calcHeadline", () => {
  it("입력 전", () => {
    expect(calcHeadline(null, { currency: "USD", price: "" })).toBe("물건 값을 넣어 보세요");
  });

  it("한도 안 → '$180 물건, 세금 없이 받습니다'", () => {
    const r = calc({ ...base, price: "180" }, RATES);
    expect(calcHeadline(r, { currency: "USD", price: "180" })).toBe("$180 물건, 세금 없이 받습니다");
  });

  it("엔 · 쉼표 · 기호 없는 통화(코드 + 공백)", () => {
    const jpy = calc({ ...base, currency: "JPY", price: "20,000", route: "other" }, RATES);
    expect(calcHeadline(jpy, { currency: "JPY", price: "20,000" })).toBe("¥20,000 물건, 세금 없이 받습니다");
    const thb = calc({ ...base, currency: "THB", price: "3000", route: "other" }, RATES);
    expect(calcHeadline(thb, { currency: "THB", price: "3000" })).toBe("฿3,000 물건, 세금 없이 받습니다");
    const unknown = calc({ ...base, currency: "USD", price: "100" }, RATES);
    expect(calcHeadline(unknown, { currency: "XAF", price: "5000" })).toBe("XAF 5,000 물건, 세금 없이 받습니다");
  });

  it("한도 넘음 + 관세율 → '세금 약 5만 원이 붙습니다' (유로 160 + 배송 20 · 8%: 관세 21,600 + 부가세 29,160)", () => {
    const r = calc({ ...base, currency: "EUR", price: "160", shipping: "20", dutyRate: "8", route: "other" }, RATES);
    expect(calcHeadline(r, { currency: "EUR", price: "160" })).toBe("세금 약 5만 원이 붙습니다");
  });

  it("관세율 0% 도 계산 (부가세만) — 250달러: 부가세 35,000", () => {
    const r = calc({ ...base, price: "250", dutyRate: "0" }, RATES);
    expect(calcHeadline(r, { currency: "USD", price: "250" })).toBe("세금 약 4만 원이 붙습니다");
  });

  it("한도 넘음 + 관세율 비움 → 금액을 지어내지 않음", () => {
    const r = calc({ ...base, price: "250" }, RATES);
    expect(calcHeadline(r, { currency: "USD", price: "250" })).toBe("관세율을 넣어 보세요"); // 작업 0296: 한도 넘은 것은 결과 카드 머리 · 한도 막대에서 보임
  });

  it("환율을 받지 못함 → '환율을 받지 못했습니다' · 다른 입력 오류는 '입력한 값을 확인해 주세요' (작업 0463)", () => {
    const noRate = calc({ ...base, currency: "AED", price: "100" }, RATES);
    expect(calcHeadline(noRate, { currency: "AED", price: "100" })).toBe("환율을 받지 못했습니다");
    const bad = calc({ ...base, price: "-3" }, RATES);
    expect(bad.ok).toBe(false);
    expect(calcHeadline(bad, { currency: "USD", price: "-3" })).toBe("입력한 값을 확인해 주세요");
  });
});

// 작업 0208 — 휴대폰 폼 위 결과 요약 한 줄 (높이는 화면이 고정 · 글만 바뀜)
import { summaryLine } from "./calc-copy";

describe("summaryLine — 휴대폰 결과 요약 (작업 0208)", () => {
  const input = { ...base, price: "180" };
  it("입력 전 · 오류는 안내 글 · 이유 그대로", () => {
    expect(summaryLine(null)).toBe("물건 값을 넣으면 결과가 보입니다");
    expect(summaryLine(calc({ ...base, price: "0" }, RATES))).toBe("물건 값은 0보다 커야 합니다");
  });
  it("한도 안 — 원화 금액 · 면세 한도 안", () => {
    expect(summaryLine(calc(input, RATES))).toBe("252,000원 · 면세 한도 이내");
  });
  it("한도 넘음 — 관세율이 있으면 '모두 합쳐 약 합계원' · 없으면 '물건 값 N원 · 관세율 필요' (작업 0296 · 0496 · 금액을 지어내지 않음)", () => {
    const withRate = calc({ ...input, price: "201", dutyRate: "8" }, RATES);
    const total = withRate.ok ? withRate.tax?.total : null;
    expect(total, "합계가 계산됨").toBeGreaterThan(281400);
    expect(summaryLine(withRate), "합계 있음 — 합계만(물건 값 · 한도 넘음 · 세금 글 없음)").toBe(`모두 합쳐 약 ${total!.toLocaleString("en-US")}원`);
    expect(summaryLine(calc({ ...input, price: "201" }, RATES)), "합계를 못 구함 — 물건 값 + 안내(합계를 지어내지 않음)").toBe("물건 값 281,400원 · 관세율 필요");
  });
});

// 작업 0461(접근성 2차) — 낭독기 알림 한 줄: 결과 표 전체가 아니라 이 한 줄만 읽힘
//   builder 가 만들 것 — calc-copy.ts 의 announceLine(result: CalcResult | null): string
import { announceLine, leftLine } from "./calc-copy";

describe("announceLine — 낭독기 알림 한 줄 (작업 0461)", () => {
  const input = { ...base, price: "180" };
  const withRate = calc({ ...input, price: "350", dutyRate: "8" }, RATES);
  const noDuty = calc({ ...input, price: "350" }, RATES);

  it("정상(한도 넘음 · 합계 있음) — '모두 합쳐 예상 n원'", () => {
    const total = withRate.ok ? withRate.tax?.total : null;
    expect(total).toBeTypeOf("number");
    expect(announceLine(withRate)).toBe(`모두 합쳐 예상 ${total!.toLocaleString("en-US")}원 · $150 줄이면 면세`);
  });

  it("면세 — '면세 한도 안 · 세금 없음'", () => {
    expect(announceLine(calc(input, RATES))).toBe("면세 한도 이내 · 세금 0원 · $20 더 사도 면세");
  });

  it("한도 넘음 · 관세율 없음 — 합계를 지어내지 않고 관세율 안내", () => {
    const line = announceLine(noDuty);
    expect(line).toContain("관세율");
    expect(line).not.toMatch(/모두 합쳐 (예상|약) [\d,]+원/);
    expect(line).toBe("면세 한도 초과 · 관세율 입력 시 합계 · $150 줄이면 면세"); // 작업 0572: 지금 문장 + " · " + 남은 금액 문장
  });

  it("오류 — 오류 글 그대로", () => {
    expect(announceLine(calc({ ...input, price: "0" }, RATES))).toBe("물건 값은 0보다 커야 합니다"); // 오류에는 남은 금액 문장을 붙이지 않음
    expect(announceLine(calc({ ...input, price: "350", dutyRate: "500" }, RATES))).toBe("관세율을 다시 넣어 주세요");
  });

  it("빈 값 — 숫자를 지어내지 않음", () => {
    expect(announceLine(null)).not.toMatch(/\d/);
  });

  it("언제나 한 줄", () => {
    for (const r of [null, withRate, noDuty, calc(input, RATES), calc({ ...input, price: "-1" }, RATES)]) expect(announceLine(r)).not.toContain("\n");
  });
});

describe("calcHeadline — 1만 원 미만 세금은 '원'을 붙여 씀 (작업 0464)", () => {
  it("8,420원", () => {
    const r = { ok: true, over: true, tax: { duty: 4_000, vat: 4_420 } } as unknown as Parameters<typeof calcHeadline>[0];
    expect(calcHeadline(r, { currency: "USD", price: "250" })).toBe("세금 약 8,420원이 붙습니다");
  });
});

describe("shortWon — 큰 제목의 줄인 금액 (작업 0464 · '원'은 붙이지 않음)", () => {
  it.each([
    [0, "0"],
    [8_420, "8,420"],
    [9_999, "9,999"],
    [10_000, "1만"],
    [1_262_251, "126만"],
    [32_630_199, "3,263만"],
    [99_994_999, "9,999만"],
    [99_995_000, "1억"], // 만 반올림이 10,000만이 되면 억
    [99_996_000, "1억"],
    [100_000_000, "1억"],
    [400_000_000, "4억"],
    [449_999_999, "4억"],
    [450_000_000, "5억"],
    [999_900_000_000, "9,999억"],
    [16_113_839_998_388, "16.1조"],
  ])("%d → %s", (n, text) => {
    expect(shortWon(n)).toBe(text);
  });
  it("1조 · 억 반올림이 1조가 되는 값은 조 단위", () => {
    expect(shortWon(1_000_000_000_000)).toBe("1조");
    expect(shortWon(999_950_000_000)).toBe("1조");
  });
});

// 작업 0572 — 직구 계산 결과: 남은 금액 · 다음에 볼 것 링크 · 내역 짧은 이름 (테스트 먼저 · 구현은 calc-copy.ts)
// 정하는 모양 (builder 는 이 그대로):
//   leftLine(result: CalcResult | null): null | { tone: "ok" | "over"; amount: string | null; text: string }
//     - null(입력 전) · ok:false(오류) → null
//     - 한도 안(over false): tone "ok" · amount = "$" + numberText(floor(limitUsd − priceUsd)) · text = `${amount} 더 사도 면세`
//     - 한도 넘음: tone "over" · amount = "$" + numberText(ceil(priceUsd − limitUsd)) · text = `${amount} 줄이면 면세`
//     - 넘은 차이가 100,000 이상: amount null · text "한도를 크게 넘었습니다"
//   announceLine: 지금 문장 + " · " + leftLine.text (입력 전 · 오류는 그대로 · 남은 금액 문장 없음)
//   nextLinks(currency: string): { href: string; label: string }[] — [{ "#customs", "이번 주 과세환율 보기 ›" }, { `/currencies/${코드}`, `${currencyName(코드)} 지금 싼 편인지 ›` }]
//   CALC_ROW_NAMES: { goods | taxable | vat: { long: 지금 이름 · short: 640 미만 이름 · sub?: 이름 아래 작은 글 } }
import { currencyName } from "@hav/shared/currency";
import { CALC_ROW_NAMES, nextLinks } from "./calc-copy";

describe("leftLine — 한도까지 남은 금액 한 줄 (작업 0572)", () => {
  const at = (price: string, route: "us-list" | "other" = "us-list") => leftLine(calc({ ...base, price, route }, RATES));

  it("입력 전 · 오류 → 줄 없음", () => {
    expect(leftLine(null)).toBeNull();
    expect(leftLine(calc({ ...base, price: "0" }, RATES))).toBeNull();
    expect(leftLine(calc({ ...base, price: "abc" }, RATES))).toBeNull();
    expect(leftLine(calc({ ...base, price: "100", dutyRate: "500" }, RATES))).toBeNull();
  });

  it("한도 안: 목록통관 한도 200달러에서 180달러 → '$20 더 사도 면세'", () => {
    expect(at("180")).toEqual({ tone: "ok", amount: "$20", text: "$20 더 사도 면세" });
  });

  it("한도 안은 내림 — 19.5 남으면 $19 (더 사도 넘지 않는 값)", () => {
    expect(at("180.5")).toEqual({ tone: "ok", amount: "$19", text: "$19 더 사도 면세" });
  });

  it("한도와 같으면 아직 한도 안 — '$0 더 사도 면세'", () => {
    expect(at("200")).toEqual({ tone: "ok", amount: "$0", text: "$0 더 사도 면세" });
  });

  it("그 밖의 나라(한도 150달러)는 그 한도 기준", () => {
    expect(at("100", "other")?.text).toBe("$50 더 사도 면세");
    expect(at("180", "other")).toEqual({ tone: "over", amount: "$30", text: "$30 줄이면 면세" });
  });

  it("한도 넘음: 350달러 → '$150 줄이면 면세'", () => {
    expect(at("350")).toEqual({ tone: "over", amount: "$150", text: "$150 줄이면 면세" });
  });

  it("한도 넘음은 올림 — 0.5 넘으면 $1 (줄이면 확실히 한도 안)", () => {
    expect(at("200.5")).toEqual({ tone: "over", amount: "$1", text: "$1 줄이면 면세" });
  });

  it("아주 조금 넘어 priceUsd 가 한도와 같게 반올림돼도 넘음이면 최소 $1 (리뷰: '$0 줄이면 면세' 금지)", () => {
    const r = calc({ ...base, price: "200.0036" }, RATES);
    expect(r.ok && r.over).toBe(true);
    expect(r.ok && r.priceUsd).toBe(200); // 반올림 뒤 값은 한도와 같음 — over 는 반올림 전 값으로 판정
    expect(leftLine(r)).toEqual({ tone: "over", amount: "$1", text: "$1 줄이면 면세" });
    expect(at("200.0036", "us-list")?.text).not.toContain("$0");
    const other = calc({ ...base, price: "150.0036", route: "other" }, RATES);
    expect(other.ok && other.priceUsd).toBe(150);
    expect(leftLine(other)?.text).toBe("$1 줄이면 면세");
  });

  it("반올림 전 차이로 계산 — 유로 189.47(= 203.0036달러)은 '$4 줄이면 면세' ($3 아님: 3달러만 줄이면 아직 넘음)", () => {
    const r = calc({ ...base, currency: "EUR", price: "189.47" }, RATES);
    expect(r.ok && r.priceUsd).toBe(203); // 반올림된 값으로 빼면 3
    expect(leftLine(r)).toEqual({ tone: "over", amount: "$4", text: "$4 줄이면 면세" });
  });

  it("한도 안도 반올림 전 차이 — 유로 183.87(= 197.0036달러)은 '$2 더 사도 면세' ($3 더 사면 넘음)", () => {
    const r = calc({ ...base, currency: "EUR", price: "183.87" }, RATES);
    expect(r.ok && r.over).toBe(false);
    expect(r.ok && r.priceUsd).toBe(197);
    expect(leftLine(r)).toEqual({ tone: "ok", amount: "$2", text: "$2 더 사도 면세" });
  });

  it("달러 소수 둘째 자리 — 203.01 → '$4 줄이면 면세' · 196.99 → '$3 더 사도 면세'", () => {
    expect(at("203.01")?.text).toBe("$4 줄이면 면세");
    expect(at("196.99")?.text).toBe("$3 더 사도 면세");
  });

  it("100,000 판정은 반올림 전 차이(gapUsd) 기준 — 100,200.0036달러는 크게 넘음", () => {
    expect(at("100200.0036")).toEqual({ tone: "over", amount: null, text: "한도를 크게 넘었습니다" });
  });

  it("관세율을 넣어도 같은 줄 (남은 금액은 물건 값만 비교)", () => {
    expect(leftLine(calc({ ...base, price: "350", dutyRate: "8" }, RATES))?.text).toBe("$150 줄이면 면세");
  });

  it("차이 99,999 달러까지는 금액을 보여 줌(쉼표) · 100,000 이상이면 '한도를 크게 넘었습니다'", () => {
    expect(at("100199")).toEqual({ tone: "over", amount: "$99,999", text: "$99,999 줄이면 면세" });
    expect(at("100200")).toEqual({ tone: "over", amount: null, text: "한도를 크게 넘었습니다" });
    expect(at("5000000")).toEqual({ tone: "over", amount: null, text: "한도를 크게 넘었습니다" });
  });

  it("다른 통화도 달러로 비교 — 엔 20,000 = 약 128.57달러(900원/100엔 · 1400원/달러)", () => {
    const r = calc({ ...base, currency: "JPY", price: "20000", route: "other" }, RATES);
    expect(r.ok && r.priceUsd).toBeCloseTo(128.57, 2);
    expect(leftLine(r)?.text).toBe("$21 더 사도 면세");
  });

  it("언제나 한 줄", () => {
    for (const p of ["180", "350", "5000000"]) expect(at(p)!.text).not.toContain("\n");
  });
});

describe("announceLine — 남은 금액 문장을 뒤에 이어 붙임 (작업 0572)", () => {
  it("입력 전 · 오류는 남은 금액 문장 없음", () => {
    expect(announceLine(null)).toBe("");
    expect(announceLine(calc({ ...base, price: "0" }, RATES))).not.toContain("면세");
  });
  it("차이가 아주 크면 '한도를 크게 넘었습니다' 를 붙임", () => {
    expect(announceLine(calc({ ...base, price: "5000000", dutyRate: "8" }, RATES))).toMatch(/ · 한도를 크게 넘었습니다$/);
  });
});

describe("nextLinks — 결과 아래 '다음에 볼 것' 링크 (작업 0572)", () => {
  it("과세환율 자리 이동 + 통화 페이지", () => {
    expect(nextLinks("USD")).toEqual([
      { href: "#customs", label: "이번 주 과세환율 보기 ›" },
      { href: "/currencies/USD", label: `${currencyName("USD")} 지금 싼 편인지 ›` },
    ]);
  });
  it("통화마다 코드 · 이름이 바뀜", () => {
    const [, second] = nextLinks("JPY");
    expect(second).toEqual({ href: "/currencies/JPY", label: `${currencyName("JPY")} 지금 싼 편인지 ›` });
  });
});

describe("CALC_ROW_NAMES — 내역 줄 이름 (640 미만은 짧은 이름 + 작은 글 · 640 이상은 지금 이름)", () => {
  it("물건 값: 짧은 이름 · 작은 글 없음", () => {
    expect(CALC_ROW_NAMES.goods).toEqual({ long: "물건 값 (원화)", short: "물건 값" });
  });
  it("과세 가격", () => {
    expect(CALC_ROW_NAMES.taxable).toEqual({ long: "과세 가격 (물건 값 + 국제 배송비)", short: "과세 가격", sub: "물건 값 + 국제 배송비" });
  });
  it("부가세", () => {
    expect(CALC_ROW_NAMES.vat).toEqual({ long: "부가세 10% ((과세 가격 + 관세) × 10%)", short: "부가세 10%", sub: "(과세 가격 + 관세) × 10%" });
  });
});
