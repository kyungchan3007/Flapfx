// 작업 0345 — 통화 상세 한 줄 답 · 자주 묻는 질문 (시안 5-new · 6-new) 의 문장 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 요구(작업서): 한 줄 답은 페이지에 이미 있는 값(오늘 값 · 1년 평균 · 1년 최저)으로만 · 질문 네 개: 지금 싼 편인가 · 큰 금액은 원화로 얼마 · 쓰는 나라 물가는 한국보다 비싼가(작업 1 페이지로 링크) · 환율은 언제 바뀌나(실제 수집 일정대로) · FAQPage
//
// builder 가 만들 것 — apps/web/src/features/currencies/detail/currency-faq.ts (순수 함수 · tsx 는 그리기만)
//   export function unitName(code: string): string                       // 단위 이름: JPY "엔" · USD "달러" · EUR "유로" · THB "바트" · VND "동" · CNY · CNH "위안" · 표에 없으면 currencyName(code)  (currencyListName 의 마지막 낱말)
//   export function answerLine(p: { code: string; rate: { baseRate: number; unit: number; date: string } | null; stats: { min: number; avg: number } | null }): { label: string; text: string } | null
//   export function bigAmount(code: string): { amount: number; text: string }   // 흔히 바꾸는 큰 금액(표 하나): JPY 100000 "10만 엔" · USD 1000 "1,000달러" · EUR 1000 "1,000유로" · CNY · CNH 10000 "1만 위안" · THB 10000 "1만 바트" · VND 1000000 "100만 동" · 그 밖은 1000 "1,000" + unitName
//   export type FaqCountry = { country: string; name: string; relative: number | null; year: number | null }
//   export function faqCountry(code: string, rows: { country: string; relative: number; year: number }[] | null): FaqCountry | null   // 그 통화를 쓰는 첫 나라(TRAVEL_COUNTRIES 순서) · 물가 줄이 없으면 relative · year 는 null · 쓰는 나라가 없으면 null
//   export type CurrencyFaqItem = { q: string; a: string; open: boolean; href: string | null }
//   export function currencyFaq(p: { code: string; name: string; rate: { baseRate: number; unit: number; date: string } | null; stats: { min: number; avg: number } | null; signal: 'cheap'|'normal'|'expensive'|null; windowDays: number; country: FaqCountry | null }): CurrencyFaqItem[]
//       name = currencyName(code) 예 "엔화" · signal = 90일 신호 단계(작업 0438) · 첫 문항 answer { verdict, lines: { label, value }[] } · a 는 구조화 데이터용 짧은 문장
//   apps/web/src/app/currencies/[code]/page.tsx — JsonLd 로 faqLd(items) (작업 0344 에 만든 apps/web/src/shared/seo/seo.ts 의 faqLd)
// 주소는 작업 0344 의 countryPath(code) = "/prices/JPN"
import { describe, expect, it } from "vitest";
import { answerLine, bigAmount, currencyFaq, faqCountry, unitName } from "./currency-faq";
import { pinBasis } from "../../../shared/signal/signal-pin-text";

const JPY = { baseRate: 846.76, unit: 100, date: "2026-11-24", source: "koreaexim" as const };
const STATS = { min: 833.45, avg: 912.92 };

describe("단위 이름", () => {
  it("엔 · 달러 · 유로 · 바트 · 동 · 위안 · 표에 없는 통화는 통화 이름", () => {
    expect(["JPY", "USD", "EUR", "THB", "VND", "CNY", "CNH"].map(unitName)).toEqual(["엔", "달러", "유로", "바트", "동", "위안", "위안"]);
    expect(unitName("AED")).toBe("디르함");
  });
});

// 작업 0496: 한 줄 답에서 오늘 값 · 1년 평균 값도 뺌("1년 평균보다 8% 낮습니다." — 지금 값은 바로 위 큰 숫자) · 1년 기록이 없을 때만 오늘 값 문장
// 작업 0366: 한 줄 답을 줄임 — 오늘 값 · 1년 평균 값 · % 만(1년 최저 부분은 뺌 · 괄호 없음) · 높으면 "높습니다" · 자주 묻는 질문 첫 답(1년 최저 포함)은 그대로
describe("한 줄 답 (시안 5-new · 작업 0366 으로 줄임)", () => {
  it("1년 평균과 견준 % 만 — \"1년 평균보다 7% 낮습니다.\" 모양(값은 위 큰 숫자에 있음)", () => {
    expect(answerLine({ code: "JPY", rate: JPY, stats: STATS })).toEqual({
      label: "한 줄 답 · 11-24 오전 고시 기준",
      text: "1년 평균보다 7% 낮습니다.",
    });
  });

  it("파운드 — 1년 평균 1,937.1원보다 9% 낮음 (값은 문장에 없음)", () => {
    const t = answerLine({ code: "GBP", rate: { baseRate: 1761.5, unit: 1, date: "2026-11-24", source: "koreaexim" as const }, stats: { min: 1741.6, avg: 1937.1 } })?.text;
    expect(t).toBe("1년 평균보다 9% 낮습니다.");
  });

  it("평균보다 높으면 '높습니다'", () => {
    const t = answerLine({ code: "USD", rate: { baseRate: 1500, unit: 1, date: "2026-11-24", source: "koreaexim" as const }, stats: { min: 1380, avg: 1450 } })?.text;
    expect(t).toBe("1년 평균보다 3% 높습니다.");
  });

  it("1년 최저 이야기는 한 줄 답에 없음 — 최저와 같은 값이어도 문장은 평균 비교만 · 평균과 반올림해 같으면 '거의 같습니다'", () => {
    const t = answerLine({ code: "JPY", rate: { baseRate: 833.45, unit: 100, date: "2026-11-24", source: "koreaexim" as const }, stats: { min: 833.45, avg: 833.4 } })?.text;
    expect(t).toBe("1년 평균과 거의 같습니다.");
  });

  it("어떤 경우에도 괄호 · '1년 최저' · '차이' 글자가 없고 마침표로 끝나는 한 문장", () => {
    const cases = [{ min: 833.45, avg: 912.92 }, { min: 833.45, avg: 833.4 }, { min: 1380, avg: 1450 }];
    for (const stats of cases) {
      const t = answerLine({ code: "JPY", rate: { baseRate: 846.76, unit: 100, date: "2026-11-24", source: "koreaexim" as const }, stats })?.text ?? "";
      expect(t, t).not.toMatch(/[()]|1년 최저|차이/);
      expect(t.endsWith("."), t).toBe(true);
    }
  });

  it("1년 기록을 못 받았으면 비교를 빼고 오늘 값만 (지어내지 않음)", () => {
    expect(answerLine({ code: "JPY", rate: JPY, stats: null })?.text).toBe("100엔은 846.76원입니다.");
  });

  it("오늘 값이 없으면 null — 상자 없음", () => {
    expect(answerLine({ code: "JPY", rate: null, stats: STATS })).toBeNull();
  });

  it("받침 없는 단위는 '는' · 있는 단위는 '은' (유로 · 바트 · 동 · 위안)", () => {
    const at = (code: string) => answerLine({ code, rate: { baseRate: 1500, unit: 1, date: "2026-11-24", source: "koreaexim" as const }, stats: null })?.text;
    expect(at("EUR")).toBe("1유로는 1,500원입니다.");
    expect(at("THB")).toBe("1바트는 1,500원입니다.");
    expect(at("VND")).toBe("1동은 1,500원입니다.");
    expect(at("CNH")).toBe("1위안은 1,500원입니다.");
  });
});

describe("큰 금액 표 (질문 둘)", () => {
  it("통화마다 흔히 바꾸는 단위 — 엔 10만 · 달러 · 유로 1,000 · 위안 · 바트 1만 · 동 100만", () => {
    expect(bigAmount("JPY")).toEqual({ amount: 100000, text: "10만 엔" });
    expect(bigAmount("USD")).toEqual({ amount: 1000, text: "1,000달러" });
    expect(bigAmount("EUR")).toEqual({ amount: 1000, text: "1,000유로" });
    expect(bigAmount("CNY")).toEqual({ amount: 10000, text: "1만 위안" });
    expect(bigAmount("CNH")).toEqual({ amount: 10000, text: "1만 위안" });
    expect(bigAmount("THB")).toEqual({ amount: 10000, text: "1만 바트" });
    expect(bigAmount("VND")).toEqual({ amount: 1000000, text: "100만 동" });
  });

  it("표에 없는 통화는 1,000 단위", () => {
    expect(bigAmount("AED")).toEqual({ amount: 1000, text: "1,000디르함" });
  });
});

describe("쓰는 나라 (질문 셋)", () => {
  const rows = [{ country: "JPN", relative: 1.12, year: 2025 }, { country: "FRA", relative: 1.2, year: 2025 }, { country: "DEU", relative: 1.15, year: 2025 }];

  it("그 통화를 쓰는 첫 나라 — 엔은 일본 · 유로는 TRAVEL_COUNTRIES 순서의 첫 나라(프랑스) · 달러는 미국", () => {
    expect(faqCountry("JPY", rows)).toEqual({ country: "JPN", name: "일본", relative: 1.12, year: 2025 });
    expect(faqCountry("EUR", rows)).toEqual({ country: "FRA", name: "프랑스", relative: 1.2, year: 2025 });
    expect(faqCountry("USD", rows)?.country).toBe("USA");
  });

  it("물가 줄이 없거나 물가를 못 받았으면 relative · year 는 null (지어내지 않음)", () => {
    expect(faqCountry("USD", rows)).toEqual({ country: "USA", name: "미국", relative: null, year: null });
    expect(faqCountry("JPY", null)).toEqual({ country: "JPN", name: "일본", relative: null, year: null });
  });

  it("여행지 표에 쓰는 나라가 없는 통화는 null", () => {
    expect(faqCountry("BRL", rows)).toBeNull();
  });
});

describe("자주 묻는 질문 넷 (시안 6-new · 처음 두 개 펼침)", () => {
  const base = { code: "JPY", name: "엔화", rate: JPY, stats: STATS, signal: "normal" as const, windowDays: 90, country: { country: "JPN", name: "일본", relative: 1.12, year: 2025 } };

  it("질문 문장 — 시안 6-new 그대로 · 순서 · 처음 두 개만 펼침", () => {
    const f = currencyFaq(base);
    expect(f.map((i) => i.q)).toEqual(["엔화 지금 싼 편인가요?", "10만 엔은 원화로 얼마인가요?", "일본 물가는 한국보다 비싼가요?", "오늘 환율은 언제 바뀌나요?"]);
    expect(f.map((i) => i.open)).toEqual([true, true, false, false]);
  });

  it("질문 2 — 매매기준율로 계산한 원화 · 송금 · 현찰은 수수료로 달라짐", () => {
    const a = currencyFaq(base)[1].a;
    expect(a).toContain("846,760원"); // 100,000 × 846.76 ÷ 100
    expect(a).toContain("매매기준율");
    expect(a).toContain("수수료");
  });

  it("질문 2 — 달러 1,000 은 '1,000달러는' · 계산 값은 원 단위로 반올림", () => {
    const f = currencyFaq({ ...base, code: "USD", name: "미국 달러", rate: { baseRate: 1399.55, unit: 1, date: "2026-11-24", source: "koreaexim" as const }, country: { country: "USA", name: "미국", relative: 1.62, year: 2025 } });
    expect(f[1].q).toBe("1,000달러는 원화로 얼마인가요?");
    expect(f[1].a).toContain("1,399,550원");
  });

  it("질문 3 — 물가 자료가 있으면 그 나라 문장 + 작업 1 페이지(/prices/JPN) 링크", () => {
    const item = currencyFaq(base)[2];
    expect(item.a).toContain("12%");
    expect(item.a).toContain("2025");
    expect(item.href).toBe("/prices/JPN");
  });

  it("질문 3 — 자료가 없으면 질문을 빼지 않고 '자료 없음' · 페이지가 없으니 링크 없음", () => {
    const item = currencyFaq({ ...base, country: { country: "JPN", name: "일본", relative: null, year: null } })[2];
    expect(item.q).toBe("일본 물가는 한국보다 비싼가요?");
    expect(item.a).toBe("자료 없음");
    expect(item.href).toBeNull();
  });

  it("질문 3 — 쓰는 나라가 여행지 표에 없는 통화는 이 질문만 뺌(질문 셋)", () => {
    const f = currencyFaq({ ...base, code: "BRL", name: "브라질 헤알", country: null });
    expect(f).toHaveLength(3);
    expect(f.some((i) => i.q.includes("물가"))).toBe(false);
  });

  it("질문 4 — 실제 수집 일정대로(평일 한국 시간 12시 이후 수출입은행 값 · 못 받으면 12:10 ~ 17:40 30분마다 다시 · 주말 · 공휴일은 직전 영업일 값)", () => {
    const a = currencyFaq(base)[3].a;
    for (const s of ["평일", "12시", "수출입은행", "12:10", "17:40", "30분", "공휴일", "직전 영업일"]) expect(a, s).toContain(s);
    // 작업 0526: 세 통화는 한국은행 ECOS 에서 받는다는 한 줄
    for (const s of ["한국은행 ECOS", "베트남 동", "필리핀 페소", "대만 달러"]) expect(a, s).toContain(s);
  });

  it("오늘 환율이 없으면 환율 값이 들어가는 답은 '자료 없음' (질문 1 · 2) · 일정 답(4)은 그대로", () => {
    const f = currencyFaq({ ...base, rate: null, stats: null });
    expect(f[0].a).toBe("자료 없음");
    expect(f[0].answer).toBeUndefined();
    expect(f[1].a).toBe("자료 없음");
    expect(f[3].a).toContain("평일");
  });
});

// 작업 0438 — 첫 답: 결론 한 줄 + 근거 짧은 줄 셋 (사용자 결정: 핵심이 한눈에 들어오게 짧은 줄로)
describe("첫 답 — 결론 · 근거 줄 · 구조화 데이터용 짧은 문장 (작업 0438)", () => {
  type P = Parameters<typeof currencyFaq>[0];
  const USD: P = { code: "USD", name: "달러", rate: { baseRate: 1326.1, unit: 1, date: "2026-12-03", source: "koreaexim" as const }, stats: { min: 1322.6, avg: 1441.3 }, signal: "cheap", windowDays: 90, country: null };
  const first = (over: Partial<P> = {}) => currencyFaq({ ...USD, ...over })[0];
  const lines = (over: Partial<P> = {}) => first(over).answer?.lines.map((l) => `${l.label} ${l.value}`);

  it("결론 셋 — 신호 낮음 · 보통 · 높음", () => {
    // 작업 0619 — 어느 기간을 본 판단인지 함께 · 화면은 좁은 폭 한 줄을 위해 짧게
    expect(first().answer?.verdict).toBe("최근 90일 중 싼 편입니다.");
    expect(first({ signal: "normal" }).answer?.verdict).toBe("최근 90일 중 보통입니다.");
    expect(first({ signal: "expensive" }).answer?.verdict).toBe("최근 90일 중 비싼 편입니다.");
  });
  it("신호가 없으면 결론 없음 · 근거는 그대로 · 문장에도 결론을 지어내지 않음", () => {
    expect(first({ signal: null }).answer?.verdict).toBeNull();
    expect(lines({ signal: null })).toHaveLength(3);
    expect(first({ signal: null }).a).toBe("오늘 1,326.1원으로 1년 평균보다 8% 낮습니다.");
  });
  it("근거 세 줄 — 오늘 · 1년 평균보다 · 1년 최저와", () => {
    expect(lines()).toEqual(["오늘 1,326.1원", "1년 평균보다 8% 낮음", "1년 최저와 0.3% 차이"]);
    expect(lines({ rate: { baseRate: 1500, unit: 1, date: "2026-12-03", source: "koreaexim" as const } })?.[1]).toBe("1년 평균보다 4% 높음");
  });
  it("같은 값 — 최저와 같으면 '같음' · 평균과 같으면 '거의 같음'", () => {
    expect(lines({ rate: { baseRate: 1322.6, unit: 1, date: "2026-12-03", source: "koreaexim" as const } })?.[2]).toBe("1년 최저와 같음");
    const same = { stats: { min: 1300, avg: 1326.1 } };
    expect(lines(same)?.[1]).toBe("1년 평균과 거의 같음");
    expect(first(same).a).toBe("네, 최근 90일 중에는 싼 편입니다. 오늘 1,326.1원으로 1년 평균과 거의 같습니다.");
  });
  it("값 없음 — 1년 기록이 없으면 오늘 줄만 · 오늘 값이 없으면 '자료 없음'", () => {
    expect(lines({ stats: null })).toEqual(["오늘 1,326.1원"]);
    expect(first({ stats: null }).a).toBe("네, 최근 90일 중에는 싼 편입니다. 오늘 1,326.1원입니다.");
    expect(first({ rate: null, stats: null }).a).toBe("자료 없음");
    expect(first({ rate: null, stats: null }).answer).toBeUndefined();
  });
  it("구조화 데이터용 a — 작업서 문장 그대로", () => {
    expect(first().a).toBe("네, 최근 90일 중에는 싼 편입니다. 오늘 1,326.1원으로 1년 평균보다 8% 낮습니다.");
  });
  it("단위가 1 이 아니면(100엔) 오늘 값 앞에 단위", () => {
    const jpy = { code: "JPY", name: "엔화", rate: JPY, stats: STATS };
    expect(lines(jpy)).toEqual(["오늘 100엔 846.76원", "1년 평균보다 7% 낮음", "1년 최저와 1.6% 차이"]);
    expect(first(jpy).a).toBe("네, 최근 90일 중에는 싼 편입니다. 오늘 100엔 846.76원으로 1년 평균보다 7% 낮습니다.");
  });
  it("내부 용어 없음 · 나눠 그리는 답은 첫 문항만", () => {
    expect(JSON.stringify(first())).not.toMatch(/신호|하위|상위|백분위/);
    expect(currencyFaq(USD).slice(1).every((i) => i.answer === undefined)).toBe(true);
  });
});

// e2e verdict-lines "자주 묻는 질문 1 의 답은 판정 줄과 같은 결론" 에서 옮김 (작업 0510)
describe("첫 답의 결론 = 판정 줄의 판정", () => {
  // 작업 0619 — 화면(short)과 구조화 자료(long)의 결론
  const RESULT: Record<string, { short: string; long: string }> = {
    낮음: { short: "최근 90일 중 싼 편입니다.", long: "네, 최근 90일 중에는 싼 편입니다." },
    보통: { short: "최근 90일 중 보통입니다.", long: "최근 90일 중에는 보통입니다." },
    높음: { short: "최근 90일 중 비싼 편입니다.", long: "최근 90일 중에는 비싼 편입니다." },
  };
  const first = (signal: "cheap" | "normal" | "expensive" | null) => currencyFaq({ code: "JPY", name: "엔화", rate: JPY, stats: STATS, signal, windowDays: 90, country: null })[0];
  it.each(["cheap", "normal", "expensive"] as const)("%s — 판정 줄 끝 낱말과 같은 결론 · 오늘 값 · 지운 설명 문장 없음", (signal) => {
    const conclusion = RESULT[pinBasis(signal, 0.12).split(" · ").at(-1)!];
    const { a, answer } = first(signal);
    expect(answer?.verdict).toBe(conclusion.short);
    expect(a).toContain(conclusion.long);
    expect(a).toMatch(/오늘 .*\d[\d,.]*원/);
    expect(a).not.toMatch(/최근 \d+일 중 (\d+%의 날보다|가장 (낮|높)습니다)|최근 \d+일 중간 수준/);
  });
  it("신호가 없으면 결론 없음", () => {
    for (const c of Object.values(RESULT)) expect(first(null).a).not.toContain(c.long);
    expect(first(null).a).not.toMatch(/최근|편입니다/);
  });
});

// e2e verdict-lines "질문 1 의 답" 에서 옮김 (작업 0510) — 결론 셋 · 신호 없음 · 오늘 값 줄은 위 0438 묶음에 있음
describe("첫 답은 지운 설명 문장이 아님 (작업 0351 · 0510)", () => {
  it.each(["cheap", "normal", "expensive", null] as const)("신호 %s — 문장 · 근거 줄 어디에도 옛 설명이 없음", (signal) => {
    const first = currencyFaq({ code: "JPY", name: "엔", rate: { baseRate: 912.3, unit: 100, date: "2026-12-03", source: "koreaexim" as const }, stats: { min: 880, avg: 950 }, signal, windowDays: 90, country: null })[0];
    const text = JSON.stringify([first.a, first.answer]);
    expect(text).toMatch(/오늘 .*\d[\d,.]*원/);
    expect(text).not.toMatch(/최근 \d+일 중 (\d+%의 날보다|가장 (낮|높)습니다)|최근 \d+일 중간 수준/);
  });
});

// 작업 0619 — 90일 판단과 1년 비교의 방향이 다를 때만 "다만" 으로 이음 (글만 읽어도 맞는 답)
describe("첫 답 — 90일 판단 + 1년 비교", () => {
  const said = (signal: "cheap" | "normal" | "expensive" | null, baseRate: number, over: { stats?: null; windowDays?: number } = {}) =>
    currencyFaq({ code: "USD", name: "달러", rate: { baseRate, unit: 1, date: "2026-12-03", source: "koreaexim" as const }, stats: over.stats === null ? null : { min: 1200, avg: 1400 }, signal, windowDays: over.windowDays ?? 90, country: null })[0].a;
  const HIGHER = 1484; // 1년 평균보다 6% 높음
  const LOWER = 1316; // 6% 낮음
  const SAME = 1400;

  it.each([
    ["cheap", HIGHER, "네, 최근 90일 중에는 싼 편입니다. 오늘 1,484원이며, 다만 1년 평균보다는 6% 높습니다."],
    ["cheap", LOWER, "네, 최근 90일 중에는 싼 편입니다. 오늘 1,316원으로 1년 평균보다 6% 낮습니다."],
    ["cheap", SAME, "네, 최근 90일 중에는 싼 편입니다. 오늘 1,400원으로 1년 평균과 거의 같습니다."],
    ["normal", HIGHER, "최근 90일 중에는 보통입니다. 오늘 1,484원으로 1년 평균보다 6% 높습니다."],
    ["normal", LOWER, "최근 90일 중에는 보통입니다. 오늘 1,316원으로 1년 평균보다 6% 낮습니다."],
    ["normal", SAME, "최근 90일 중에는 보통입니다. 오늘 1,400원으로 1년 평균과 거의 같습니다."],
    ["expensive", HIGHER, "최근 90일 중에는 비싼 편입니다. 오늘 1,484원으로 1년 평균보다 6% 높습니다."],
    ["expensive", LOWER, "최근 90일 중에는 비싼 편입니다. 오늘 1,316원이며, 다만 1년 평균보다는 6% 낮습니다."],
    ["expensive", SAME, "최근 90일 중에는 비싼 편입니다. 오늘 1,400원으로 1년 평균과 거의 같습니다."],
    [null, HIGHER, "오늘 1,484원으로 1년 평균보다 6% 높습니다."],
  ] as const)("%s · 오늘 %s", (signal, rate, text) => {
    expect(said(signal, rate)).toBe(text);
  });

  it("1년 기록이 없으면 비교 없음 · 기간 숫자는 받은 값 그대로", () => {
    expect(said("expensive", LOWER, { stats: null })).toBe("최근 90일 중에는 비싼 편입니다. 오늘 1,316원입니다.");
    expect(said("cheap", LOWER, { windowDays: 60 })).toMatch(/^네, 최근 60일 중에는 /);
  });
});
