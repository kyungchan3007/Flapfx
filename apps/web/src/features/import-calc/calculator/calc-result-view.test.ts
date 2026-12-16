// 작업 0584 (#828-1) — 결과 카드의 문구 · 색 판단은 view 파일의 순수 함수 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   화면 모양 · 문구는 지금 그대로 — 기대값은 지금 calc-result.tsx 에 적힌 값
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calc, type Rate } from "./calc";
import { type CalcResultInput, TALLEST, calcResultView } from "./calc-result-view";

const rates: Record<string, Rate> = { USD: { baseRate: 1400, unit: 1 } as Rate };
const ok = (price: string, dutyRate = "") => {
  const r = calc({ currency: "USD", price, shipping: "", dutyRate, route: "other" }, rates);
  if (!r.ok) throw new Error(r.reason);
  return r;
};
const rate = { date: "2026-12-15", source: "koreaexim" } as CalcResultInput["rate"];
const view = (input: Partial<CalcResultInput>) => calcResultView({ result: null, currency: "USD", rate, dutyRate: "", ...input });

describe("환율 줄", () => {
  it("과세환율 출처가 있으면 그 이름", () => {
    expect(view({ source: { label: "관세청 과세환율" } as CalcResultInput["source"] }).rateText).toBe("관세청 과세환율");
  });
  it("없으면 '날짜 기준 · 출처' · 환율도 없으면 안내", () => {
    expect(view({}).rateText).toMatch(/^2026-12-15 기준 · .+/);
    expect(view({}).rateText).not.toContain("undefined");
    expect(view({ rate: undefined }).rateText).toBe("환율을 받지 못했습니다");
  });
});

describe("관세 줄 이름", () => {
  it("세금이 붙고 관세율이 있으면 (%) 를 붙임", () => {
    expect(view({ result: ok("350", "8"), dutyRate: "8" }).dutyName).toBe("관세 (8%)");
  });
  it("한도 안이거나 관세율이 없으면 '관세'", () => {
    expect(view({ result: ok("100", "8"), dutyRate: "8" }).dutyName).toBe("관세");
    expect(view({ result: ok("350") }).dutyName).toBe("관세");
  });
});

describe("합계 · 내역 값", () => {
  it("한도 안 — 물건 값이 합계 · 세금 0 · 과세 가격은 없음(0원)", () => {
    const r = ok("100");
    const v = view({ result: r });
    expect(v.amounts).toEqual({ price: r.priceKrw, taxable: null, duty: 0, vat: 0, total: r.priceKrw });
    expect(v.totalMissing).toBe(false);
  });
  it("넘음 · 관세율 있음 — 세금 포함 합계", () => {
    const r = ok("350", "8");
    const v = view({ result: r, dutyRate: "8" });
    expect(v.amounts.total).toBe(r.tax!.total);
    expect(v.totalMissing).toBe(false);
  });
  it("넘음 · 관세율 없음 — 숫자를 지어내지 않고 합계 없음", () => {
    const v = view({ result: ok("350") });
    expect([v.amounts.duty, v.amounts.vat, v.amounts.total]).toEqual([null, null, null]);
    expect(v.totalMissing).toBe(true);
  });
});

describe("큰 숫자", () => {
  it("합계를 보임 · 합계를 못 구하면 물건 값 · 결과가 없으면 0 · 글자 크기 판단 없음", () => {
    expect(view({ result: ok("350", "8"), dutyRate: "8" }).big).toBe(ok("350", "8").tax!.total);
    expect(view({ result: ok("350") }).big).toBe(ok("350").priceKrw);
    const empty = view({});
    expect([empty.big, empty.bigBoxClass, empty.bigBoxStyle]).toEqual([0, "", undefined]);
  });
  it("'원'까지 열두 글자를 넘으면 휴대폰에서 글자를 줄임", () => {
    expect(view({ result: ok("350", "8"), dutyRate: "8" }).bigNumberClass).toBe(""); // 6~7 자리
    const long = view({ result: ok("9999999999", "100"), dutyRate: "100" });
    expect(long.bigNumberClass).toBe("min-[391px]:max-sm:text-[1.75rem]");
    expect(long.bigBoxClass).toContain("max-[391px]:items-center");
  });
});

describe("막대 · 점 색", () => {
  it("막대 — 넘으면 비쌈 · 안이면 햇빛", () => {
    expect(view({ result: ok("350") }).barClass).toBe("bg-pin-expensive");
    expect(view({ result: ok("100") }).barClass).toBe("bg-sun");
  });
  it("남은 금액 점 — 한도 안은 쌈 · 넘음은 비쌈 · 결과가 없으면 줄 없음", () => {
    expect(view({ result: ok("100") }).left?.dotClass).toBe("bg-pin-cheap");
    expect(view({ result: ok("350") }).left?.dotClass).toBe("bg-pin-expensive");
    expect(view({}).left).toBeNull();
  });
});

describe("숨긴 높이 층이 그리는 가장 큰 상태 (TALLEST)", () => {
  it("한도를 넘은 결과 · 가장 큰 금액 · 관세율 100 · 다섯 개 합산 문장", () => {
    const { result, dutyRate, sentence } = TALLEST;
    expect(result?.ok && result.over).toBe(true);
    expect(result?.ok && result.priceUsd).toBeGreaterThanOrEqual(9_999_999_999);
    expect(dutyRate).toBe("100");
    expect(sentence.startsWith("물건 다섯 개 합계 ")).toBe(true);
    expect(sentence).toMatch(/하나씩은 한도 안이지만 합치면 넘습니다$/);
  });
});

describe("소스 — 폭 구간 높이 목록과 긴 줄이 없음", () => {
  const dir = new URL("./", import.meta.url);
  const read = (name: string) => readFileSync(new URL(name, dir), "utf8");
  it("결과 카드에 폭 구간 min-h(…]:min-h-) 가 없음 · 넓은 화면 lg 높이는 그대로", () => {
    const src = read("calc-result.tsx");
    expect(src.match(/[^\s"'`]*\]:min-h-[^\s"'`]*/g) ?? []).toEqual([]);
    expect(src).toContain("lg:min-h-[36.3rem]");
  });
  it("계산기 폴더에 300자 넘는 줄이 없음", () => {
    const long = readdirSync(dir)
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
      .flatMap((f) => read(f).split("\n").flatMap((line, i) => (line.length > 300 ? [`${f}:${i + 1} (${line.length})`] : [])));
    expect(long).toEqual([]);
  });
});
