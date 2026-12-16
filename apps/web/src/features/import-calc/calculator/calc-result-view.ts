// 직구 결과 카드의 문구 · 색 · 글자 크기 판단 (작업 0584) — 화면(calc-result.tsx)은 결과를 받아 그리기만 함 · 순수 함수
import { SOURCE_NAME } from "@hav/shared/currency";
import { numberText } from "@hav/shared/format";
import type { FxRate } from "@hav/shared/fx";
import type { CSSProperties } from "react";
import type { RateSource } from "../common/customs-rate";
import type { CalcResult } from "./calc";
import { amountEm, leftLine, leftParts } from "./calc-copy";

/** 390 이하: 금액 글자를 칸 폭(cqw)에 맞춰 줄임 · 12px 아래로는 안 감 (작업 0506) */
export const FIT = "max-[391px]:text-[length:max(0.75rem,min(var(--cap),calc(100cqw/var(--fit))))]";
/** 392 이상: 지금 크기(clamp)와 칸 폭 ÷ 금액 글자 폭 중 작은 값 — 아주 큰 금액이 칸을 넘지 않게 (작업 0574 · 보통 금액은 지금 크기 그대로) */
const FIT_WIDE = "min-[392px]:text-[length:min(clamp(2.25rem,6vw,3.5rem),calc(100cqw/var(--fit)))]";
/** 390 이하는 금액 길이와 상관없이 줄 높이 하나(45px) — 긴 금액은 글자만 줄어 아래 칸이 움직이지 않음 (작업 0506 · 0509) */
export const BIG_HEIGHT = "max-[391px]:h-[2.8125rem]";

export const fitVars = (value: number, cap: string) => ({ "--fit": amountEm(value), "--cap": cap }) as CSSProperties;

export type CalcResultInput = {
  result: CalcResult | null;
  currency: string;
  rate: FxRate | undefined;
  source?: RateSource;
  dutyRate: string;
};

export function calcResultView({ result: r, currency, rate, source, dutyRate }: CalcResultInput) {
  const ok = r?.ok ? r : null;
  const tax = ok?.tax ?? null;
  // 큰 숫자 = "모두 합쳐 예상"(합계) — 한도 안이면 합계가 물건 값 그대로
  // 한도를 넘었는데 합계를 계산할 수 없는 상태(관세율 없음)는 물건 값 그대로 둠 (숫자를 지어내지 않음 · 사용자 결정 대기 · 작업 0291)
  const big = ok ? (ok.tax?.total ?? ok.priceKrw) : 0;
  // 긴 금액(열두 글자 넘음)은 휴대폰에서 글자를 줄여 한 줄 (작업 0208)
  const longBig = `${numberText(big)}원`.length > 12;
  const left = leftLine(r);
  return {
    currency,
    rateText: source ? source.label : rate ? `${rate.date} 기준 · ${SOURCE_NAME[rate.source]}` : "환율을 받지 못했습니다",
    big,
    bigBoxClass: ok ? `${FIT} ${FIT_WIDE} ${BIG_HEIGHT} ${longBig ? "max-[391px]:flex max-[391px]:items-center" : ""}` : "",
    bigBoxStyle: ok ? fitVars(big, longBig ? "1.75rem" : "2.25rem") : undefined,
    bigNumberClass: longBig ? "min-[391px]:max-sm:text-[1.75rem]" : "",
    barClass: ok?.over ? "bg-pin-expensive" : "bg-sun",
    left: left ? { ...leftParts(left), dotClass: left.tone === "ok" ? "bg-pin-cheap" : "bg-pin-expensive" } : null,
    dutyName: `관세${tax && dutyRate ? ` (${dutyRate}%)` : ""}`,
    /** 내역 값 — taxable 이 null 이면 한도 안(0원) · duty · vat · total 이 null 이면 계산할 수 없음 */
    amounts: {
      price: ok?.priceKrw ?? null,
      taxable: tax?.taxableKrw ?? null,
      duty: tax ? tax.duty : 0,
      vat: tax ? tax.vat : 0,
      total: tax ? tax.total : (ok?.priceKrw ?? null),
    },
    /** 한도를 넘었는데 관세율이 없어 합계를 못 구함 */
    totalMissing: tax !== null && tax.total === null,
  };
}

export type CalcResultView = ReturnType<typeof calcResultView>;

/** 14자리 — $9,999,999,999 를 어느 통화로 바꿔도 덮는 원화 금액 */
const HUGE_WON = 99_999_999_999_999;

/** 가장 큰 상태 — 숨긴 층에 그려 카드 높이를 잡음 (작업 0584 · 폭마다 잰 최소 높이 목록을 대신함) */
export const TALLEST: CalcResultInput & { sentence: string } = {
  result: {
    ok: true,
    priceKrw: HUGE_WON,
    priceUsd: 9_999_999_999,
    limitUsd: 200,
    leftUsd: 0,
    gapUsd: 9_999_999_799,
    over: true,
    ratio: 1,
    tax: { taxableKrw: HUGE_WON, duty: HUGE_WON, vat: HUGE_WON, total: HUGE_WON },
  },
  currency: "KWD", // "다음에 볼 것" 링크 글이 가장 긴 통화 이름
  rate: undefined,
  source: { kind: "customs", weekStart: "2026-00-00", label: "관세청 과세환율 · 2026-00-00 주 고시" },
  dutyRate: "100",
  sentence: `물건 다섯 개 합계 ${Array(5).fill("₫9,999,999.99").join(" + ")} = ₫49,999,999.95 · 하나씩은 한도 안이지만 합치면 넘습니다`,
};
