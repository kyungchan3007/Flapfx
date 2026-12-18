// 작업 0165 — 환율 월평균과 수입물가지수를 같은 달끼리 맞추기 · "준비 중" (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — apps/web/src/features/import-calc/import-price/import-price.ts (순수 함수 · 화면 상태 없음)
//   export type MonthPoint = { period: string /* YYYY-MM */; value: number }
//   alignMonthly(fx: MonthPoint[], price: MonthPoint[]): { period: string; fx: number | null; price: number | null }[]
//     - 두 자료의 달을 합쳐 오름차순 · 같은 달끼리 한 줄 · 한쪽만 있는 달은 없는 쪽이 null (지어내지 않음 · 가운데를 채우지 않음)
//   importPriceView(fx: MonthPoint[] | null | undefined, price: MonthPoint[] | null | undefined)   // 작업 0616: 월 점을 받음 (화면에서 평균을 다시 내지 않음)
//     : { kind: "preparing" } | { kind: "ready"; rows: { period: string; fx: number | null; price: number | null }[]; both: number /* 둘 다 있는 달 수 */ }
//     - 수입물가가 없거나 비었거나, 환율이 없거나, 둘 다 있는 달이 하나도 없으면 { kind: "preparing" } ("준비 중" · 숫자 없음)
import { describe, expect, it } from "vitest";
import { alignMonthly, importPriceKpis, importPriceView } from "./import-price";

describe("같은 달끼리 맞추기", () => {
  const fx = [{ period: "2026-07", value: 1380 }, { period: "2026-08", value: 1390 }, { period: "2026-10", value: 1410 }];
  const price = [{ period: "2026-08", value: 135 }, { period: "2026-09", value: 136 }, { period: "2026-10", value: 137 }];

  it("같은 달은 한 줄 · 한쪽만 있는 달은 없는 쪽이 null", () => {
    expect(alignMonthly(fx, price)).toEqual([
      { period: "2026-07", fx: 1380, price: null },
      { period: "2026-08", fx: 1390, price: 135 },
      { period: "2026-09", fx: null, price: 136 },
      { period: "2026-10", fx: 1410, price: 137 },
    ]);
  });

  it("순서가 섞여 들어와도 오래된 달부터", () => {
    expect(alignMonthly([...fx].reverse(), [...price].reverse()).map((r) => r.period)).toEqual(["2026-07", "2026-08", "2026-09", "2026-10"]);
  });

  it("한쪽이 비어도 다른 쪽 달은 남고 빈 쪽은 모두 null · 둘 다 비면 빈 배열", () => {
    expect(alignMonthly([], price).every((r) => r.fx === null)).toBe(true);
    expect(alignMonthly(fx, []).every((r) => r.price === null)).toBe(true);
    expect(alignMonthly([], [])).toEqual([]);
  });
});

describe("importPriceView — 자료가 없으면 '준비 중'", () => {
  const months = [{ period: "2026-08", value: 1390 }, { period: "2026-10", value: 1410 }];
  const price = [{ period: "2026-08", value: 135 }, { period: "2026-09", value: 136 }];

  it("수입물가가 null · undefined · 빈 배열 → preparing (환율만 있어도 숫자를 보이지 않음)", () => {
    for (const p of [null, undefined, []]) expect(importPriceView(months, p), String(p)).toEqual({ kind: "preparing" });
  });

  it("환율이 없어도 preparing", () => {
    for (const f of [null, undefined, []]) expect(importPriceView(f, price), String(f)).toEqual({ kind: "preparing" });
  });

  it("둘 다 있지만 겹치는 달이 하나도 없으면 preparing", () => {
    expect(importPriceView([{ period: "2026-01", value: 1300 }], price)).toEqual({ kind: "preparing" });
  });

  it("겹치는 달이 있으면 ready · rows 는 맞춘 결과 · both 는 둘 다 있는 달 수 (한쪽만 있는 달은 null 로 남김)", () => {
    const v = importPriceView(months, price);
    expect(v).toEqual({
      kind: "ready",
      both: 1,
      rows: [
        { period: "2026-08", fx: 1390, price: 135 },
        { period: "2026-09", fx: null, price: 136 },
        { period: "2026-10", fx: 1410, price: null },
      ],
    });
  });
});

// 작업 0616
describe("importPriceView — 받은 월평균을 그대로 씀", () => {
  it("긴 소수도 다시 계산 · 반올림하지 않음", () => {
    const v = importPriceView([{ period: "2026-08", value: 1390.1234567890123 }], [{ period: "2026-08", value: 135 }]);
    expect(v).toMatchObject({ kind: "ready", rows: [{ period: "2026-08", fx: 1390.1234567890123, price: 135 }] });
  });
});

// 작업 0200 — 수입물가와 환율 영역의 큰 숫자 두 개 (최근 값 + 전달보다)
//   importPriceKpis(rows: AlignedMonth[]): { price: Kpi | null; fx: Kpi | null }   Kpi = { period: string; value: number; delta: number | null }
//   - 각 값의 가장 최근 달 · delta = 그 값 − 바로 앞에 있는 값 (앞이 없으면 null) · 값이 하나도 없으면 null (지어내지 않음)
describe("importPriceKpis", () => {
  it("최근 값과 전달보다 차이", () => {
    const rows = [
      { period: "2026-08", fx: 1400, price: 150 },
      { period: "2026-09", fx: 1360, price: 159.72 },
      { period: "2026-10", fx: 1338, price: 156.86 },
    ];
    const k = importPriceKpis(rows);
    expect(k.fx).toMatchObject({ period: "2026-10", value: 1338, delta: -22 });
    expect(k.price?.period).toBe("2026-10");
    expect(k.price?.value).toBe(156.86);
    expect(k.price?.delta).toBeCloseTo(-2.86, 5);
  });
  it("한쪽이 마지막 달에 없으면 그 값의 가장 최근 달 · 값이 하나뿐이면 delta null · 없으면 null", () => {
    const k = importPriceKpis([
      { period: "2026-09", fx: 1360, price: 159 },
      { period: "2026-10", fx: 1338, price: null },
    ]);
    expect(k.price).toEqual({ period: "2026-09", value: 159, delta: null });
    expect(k.fx?.delta).toBe(-22);
    expect(importPriceKpis([])).toEqual({ price: null, fx: null });
  });
});
