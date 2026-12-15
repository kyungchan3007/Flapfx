// /calc(직구 계산) 결과 큰 문장 (작업 0170 · Figma 05) — 기존 IMP-01 ~ 06 규칙 그대로 · 금액을 지어내지 않음
import { currencyName, currencySymbol } from "@hav/shared/currency";
import { numberText } from "@hav/shared/format";
import { type CalcInput, type CalcResult, parseAmount } from "./calc";

/** 기호가 있는 통화는 붙여서($180) · 없는 통화는 코드 + 공백(THB 5,000) */
function money(currency: string, price: string): string {
  const symbol = currencySymbol(currency);
  const n = parseAmount(price);
  const amount = typeof n === "number" && Number.isFinite(n) ? numberText(n, { maximumFractionDigits: 2 }) : price.trim();
  return symbol === currency ? `${currency} ${amount}` : `${symbol}${amount}`;
}

/** 큰 제목에 쓰는 줄인 금액("원" 앞까지) — 1만 미만 그대로 · 만 · 억 단위 반올림 · 1조 이상은 소수 첫째 (작업 0464) · 반올림이 단위를 넘으면 위 단위 · 정확한 값은 결과 카드 · 알림에 */
export function shortWon(n: number): string {
  if (n < 10_000) return numberText(n);
  const man = Math.round(n / 1e4);
  if (man < 10_000) return `${numberText(man)}만`;
  const eok = Math.round(n / 1e8);
  if (eok < 10_000) return `${numberText(eok)}억`;
  return `${numberText(n / 1e12, { maximumFractionDigits: 1 })}조`;
}

/** 입력이 틀렸을 때의 큰 제목 — 오류 내용은 입력칸 아래 · 결과 카드에만 (작업 0463) */
const INPUT_ERROR_HEADLINE = "입력한 값을 확인해 주세요";

/** 입력 오류 제목이면 줄바꿈 자리에서 나눈 두 조각 · 아니면 null */
export const errorHeadlineLines = (text: string): [string, string] | null => (text === INPUT_ERROR_HEADLINE ? ["입력한 값을", "확인해 주세요"] : null);

export function calcHeadline(result: CalcResult | null, input: Pick<CalcInput, "currency" | "price">): string {
  if (!result) return "물건 값을 넣어 보세요";
  if (!result.ok) return result.field === "rate" ? "환율을 받지 못했습니다" : INPUT_ERROR_HEADLINE;
  if (!result.over) return `${money(input.currency, input.price)} 물건, 세금 없이 받습니다`;
  const { duty, vat } = result.tax ?? { duty: null, vat: null };
  if (duty !== null && vat !== null) {
    // 줄인 금액(만 · 억 · 조) 뒤의 "원"은 띄어 씀(확정 시안) — 붙이면 320 폭에서 한 덩어리가 넘어가 세 줄
    const amount = shortWon(duty + vat);
    return `세금 약 ${amount}${/[만억조]$/.test(amount) ? " " : ""}원이 붙습니다`;
  }
  return "관세율을 넣어 보세요"; // 한도를 넘은 것은 결과 카드 머리 · 한도 막대에서 보임 (작업 0296)
}

/** 휴대폰 폼 위 결과 요약 한 줄 (작업 0208) — 금액 · 판정 · 숫자는 계산 결과만 (관세율이 없으면 세금을 지어내지 않고 안내) */
export function summaryLine(result: CalcResult | null): string {
  if (!result) return "물건 값을 넣으면 결과가 보입니다";
  if (!result.ok) return result.reason;
  const won = `${numberText(result.priceKrw)}원`;
  if (!result.over) return `${won} · 면세 한도 안`;
  // 한도 넘음 — 합계가 있으면 합계 · 관세율이 없어 합계를 못 구하면 물건 값 + 안내 (작업 0296 · 숫자는 계산 결과에서만)
  const total = result.tax?.total ?? null;
  return total !== null ? `모두 합쳐 약 ${numberText(total)}원` : `물건 값 ${won} · 관세율 필요`;
}

/** 한도까지 남은 금액 한 줄 (작업 0572) — 입력 전 · 오류는 null · 한도 안은 내림 · 넘음은 올림(줄이면 확실히 안으로) · 차이가 10만 달러 이상이면 금액 없이 */
export type LeftLine = { tone: "ok" | "over"; amount: string | null; text: string };
const LEFT_BIG_USD = 100_000;
export function leftLine(result: CalcResult | null): LeftLine | null {
  if (!result || !result.ok) return null;
  if (!result.over) {
    const amount = `$${numberText(Math.floor(result.limitUsd - result.priceUsd))}`;
    return { tone: "ok", amount, text: `${amount} 더 사도 면세` };
  }
  const gap = Math.max(1, Math.ceil(result.priceUsd - result.limitUsd)); // 넘었는데 차이가 반올림으로 0 이 되면 최소 $1
  if (gap >= LEFT_BIG_USD) return { tone: "over", amount: null, text: "한도를 크게 넘었습니다" };
  const amount = `$${numberText(gap)}`;
  return { tone: "over", amount, text: `${amount} 줄이면 면세` };
}

/** 금액(굵게)과 나머지 글로 나눔 — 금액이 없으면 글 전체가 나머지 */
export const leftParts = (line: LeftLine): { amount: string | null; rest: string } => ({ amount: line.amount, rest: line.amount ? line.text.slice(line.amount.length) : line.text });

/** 결과 아래 "다음에 볼 것" 링크 둘 (작업 0572) */
export const nextLinks = (currency: string): { href: string; label: string }[] => [
  { href: "#customs", label: "이번 주 과세환율 보기 ›" },
  { href: `/currencies/${currency}`, label: `${currencyName(currency)} 지금 싼 편인지 ›` },
];

/** 내역 줄 이름 (작업 0572) — 640 이상 long · 미만 short + 이름 아래 작은 글 sub */
export const CALC_ROW_NAMES: Record<"goods" | "taxable" | "vat", { long: string; short: string; sub?: string }> = {
  goods: { long: "물건 값 (원화)", short: "물건 값" },
  taxable: { long: "과세 가격 (물건 값 + 국제 배송비)", short: "과세 가격", sub: "물건 값 + 국제 배송비" },
  vat: { long: "부가세 10% ((과세 가격 + 관세) × 10%)", short: "부가세 10%", sub: "(과세 가격 + 관세) × 10%" },
};

/** 낭독기에 알릴 한 줄 (작업 0461 · 0572) — 입력 전에는 빈 글 · 오류는 이유 · 숫자는 계산 결과만 · 뒤에 남은 금액 문장 */
export function announceLine(result: CalcResult | null): string {
  if (!result) return "";
  if (!result.ok) return result.reason;
  const left = leftLine(result)?.text ?? "";
  if (!result.over) return `면세 한도 안 · 세금 없음 · ${left}`;
  const total = result.tax?.total ?? null;
  return `${total !== null ? `모두 합쳐 예상 ${numberText(total)}원` : "면세 한도 넘음 · 관세율을 넣으면 합계"} · ${left}`;
}

/** 한도 막대 너비 — 넘으면 끝까지 (작업 0312 에 calc-result.tsx 에서 옮김) */
export const limitWidth = (ratio: number) => `${Math.min(1, ratio) * 100}%`;

/** 글자판 달러 — 정수 */
export const usdWhole = (usd: number) => Math.round(usd);

/** 오류 글 id — 입력칸의 aria-describedby 와 보이는 오류 글이 같이 씀 (작업 0461) */
export const errorId = (id: string) => `${id}-error`;

/** 입력 한도 안내 글 id */
export const noteId = (id: string) => `${id}-max`;

/** 입력칸에 붙일 속성 — 오류가 있으면 오류 글, 없고 한도 안내가 있으면 안내 글을 연결 */
export const errorProps = (id: string, error: string | null, note: string | null = null) => (error ? { "aria-invalid": true, "aria-describedby": errorId(id) } : note ? { "aria-describedby": noteId(id) } : {});

/** 금액 한 줄이 차지하는 글자 폭(em · 넓은 글꼴까지 넉넉히: 숫자 0.75 · 쉼표 0.35 · "원" 1.1) — 390 이하에서 글자 크기를 칸 폭에 맞춤 (작업 0506) */
export function amountEm(value: number): number {
  const text = numberText(value);
  const digits = text.replace(/\D/g, "").length;
  return Math.round((digits * 0.75 + (text.length - digits) * 0.35 + 1.1) * 100) / 100;
}
