// 입력칸 걸러내기 (작업 0463) — 순수 함수 · 숫자 칸은 숫자(와 소수점 하나)만 남기고 천 단위 쉼표를 자동으로 · 검색칸은 숫자만 지움 · 커서는 같은 글자 뒤에 둠

/** 한도(작업 0463) — intDigits 정수 자릿수 · decimals 소수 자릿수 · max 값 · 넘는 입력은 받지 않음 */
export type NumberRule = { decimal: boolean; comma: boolean; intDigits?: number; decimals?: number; max?: number };
export type InputRule = NumberRule | "no-digits";

// 칸별 한도는 여기 한 곳
/** 금액 (물건 값 · 배송비 · 환산 금액) */
export const MONEY: NumberRule = { decimal: true, comma: true, intDigits: 10, decimals: 2 };
/** 관세율 (%) */
export const RATE: NumberRule = { decimal: true, comma: false, max: 100, decimals: 2 };
/** 원 단위 정수 금액 (여행 하루 예산) */
export const WON: NumberRule = { decimal: false, comma: true, intDigits: 9 };
/** 일수 */
export const DAYS: NumberRule = { decimal: false, comma: false, max: 365 };
/** 나라 · 도시 · 통화 검색 — 이름에 숫자가 든 대상이 없음 */
export const NO_DIGITS = "no-digits";

/** 남길 글자만 (쉼표는 사용자가 치는 글자가 아니라 버림 · 소수점은 첫 번째 하나) */
function keep(text: string, rule: InputRule): string {
  if (rule === "no-digits") return text.replace(/\p{Nd}/gu, "");
  const only = text.replace(rule.decimal ? /[^0-9.]/g : /[^0-9]/g, "");
  const dot = only.indexOf(".");
  return dot < 0 ? only : only.slice(0, dot + 1) + only.slice(dot + 1).replace(/\./g, "");
}

/** 정수 부분에만 천 단위 쉼표 — 끝의 소수점 · 소수 자리는 그대로 */
function withCommas(plain: string): string {
  const [whole, ...rest] = plain.split(".");
  return [whole.replace(/\B(?=(\d{3})+(?!\d))/g, ","), ...rest].join(".");
}

export function filterText(text: string, rule: InputRule): string {
  const kept = keep(text, rule);
  return rule !== "no-digits" && rule.comma ? withCommas(kept) : kept;
}

/** 걸러낸 글과 커서 자리 — 커서 앞에 남는 글자 수가 같은 곳 (자동 쉼표는 세지 않음) */
export function filterInput(text: string, caret: number, rule: InputRule): { value: string; caret: number } {
  const value = filterText(text, rule);
  const count = keep(text.slice(0, caret), rule).length;
  if (rule === "no-digits" || !rule.comma) return { value, caret: Math.min(count, value.length) };
  let at = 0;
  for (let seen = 0; at < value.length && seen < count; at += 1) if (value[at] !== ",") seen += 1;
  return { value, caret: at };
}

export type Limit = "max" | "decimals";

/** 넘는 한도 — 없으면 null */
export function overLimit(text: string, rule: InputRule): Limit | null {
  if (rule === "no-digits") return null;
  const kept = keep(text, rule);
  const [whole, fraction = ""] = kept.split(".");
  if ((rule.intDigits !== undefined && whole.length > rule.intDigits) || (rule.max !== undefined && Number(kept) > rule.max)) return "max";
  return rule.decimals !== undefined && fraction.length > rule.decimals ? "decimals" : null;
}

/** 입력이 막혔을 때의 안내 글 */
export function limitNote(rule: NumberRule, limit: Limit): string {
  if (limit === "decimals") return `소수점 아래 ${rule.decimals}자리까지`;
  const max = rule.max ?? 10 ** (rule.intDigits ?? 0) - 1;
  return `최대 ${withCommas(String(max))}까지`;
}
