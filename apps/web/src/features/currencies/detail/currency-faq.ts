// 통화 상세 한 줄 답 · 자주 묻는 질문의 문장 (작업 0345 · 시안 5-new · 6-new) — 순수 함수 · tsx 는 그리기만
// 페이지에 이미 있는 값(오늘 값 · 1년 평균 · 1년 최저 · 90일 신호 · 물가)으로만 · 받지 못한 값은 "자료 없음" (지어내지 않음 · AGENTS 규칙 7)
import { eunNeun } from "@hav/shared/josa";
import { currencyListName, rateMaxDigits } from "@hav/shared/currency";
import { numberText } from "@hav/shared/format";
import type { FxRate } from "@hav/shared/fx";
import { noticeBasis } from "@/shared/rate/notice";
import type { Signal } from "@hav/shared/signal";
import { TRAVEL_COUNTRIES, countriesOf, countryPath, priceGapSentence } from "@hav/shared/travel";

type Rate = { baseRate: number; unit: number; date: string; source: FxRate["source"] };
type Stats = { min: number; avg: number };

/** 단위 이름 — "엔" · "달러" · "유로" (통화 상세 목록 이름의 마지막 낱말 · 표에 없으면 통화 이름) */
export const unitName = (code: string): string => currencyListName(code).split(" ").at(-1) ?? code;

/** 원 값 글 — 1,000원 이상은 소수 첫째 자리까지 · 미만은 둘째 자리까지 · 끝자리 0 은 생략 (통화 상세 전부가 쓰는 같은 규칙) */
const won = (v: number) => `${numberText(v, { minimumFractionDigits: 0, maximumFractionDigits: rateMaxDigits(v) })}원`;

/** 오늘 값을 1년 평균 · 1년 최저와 견줌 — 평균은 반올림한 % (0 이면 거의 같음) · 최저는 소수 첫째 자리 차이(0.0 이면 같은 값) */
function compare(rate: Rate, stats: Stats) {
  const pct = Math.round((rate.baseRate / stats.avg - 1) * 100);
  const gap = Math.round(((rate.baseRate - stats.min) / stats.min) * 1000) / 10;
  return {
    avgGap: pct === 0 ? null : `${Math.abs(pct)}% ${pct < 0 ? "낮" : "높"}`,
    avgSide: Math.sign(pct),
    minGap: gap === 0 ? null : `${gap.toFixed(1)}%`,
  };
}

const unitText = (code: string, rate: Rate) => `${rate.unit}${unitName(code)}`;

/** 90일 신호와 1년 평균 비교의 방향이 다른가 — 싼 편인데 평균보다 높음 · 비싼 편인데 낮음 (작업 0619) */
const opposed = (signal: Signal | null, avgSide: number) => (signal === "cheap" && avgSide > 0) || (signal === "expensive" && avgSide < 0);

/** 한 줄 답 (시안 5-new · 작업 0366 으로 줄임) — 오늘 값 · 1년 평균 값 · % 만 (1년 최저는 자주 묻는 질문 첫 답에) · 오늘 값이 없으면 null (상자 없음) · 1년 기록이 없으면 오늘 값만 */
export function answerLine(p: { code: string; rate: Rate | null; stats: Stats | null }): { label: string; text: string } | null {
  if (!p.rate) return null;
  const label = `한 줄 답 · ${noticeBasis(p.rate)} 기준`;
  const head = `${unitText(p.code, p.rate)}${eunNeun(unitText(p.code, p.rate))} ${won(p.rate.baseRate)}`;
  if (!p.stats) return { label, text: `${head}입니다.` };
  const c = compare(p.rate, p.stats);
  return { label, text: c.avgGap ? `1년 평균보다 ${c.avgGap}습니다.` : "1년 평균과 거의 같습니다." };
}

const BIG: Record<string, { amount: number; text: string }> = {
  JPY: { amount: 100000, text: "10만 엔" },
  USD: { amount: 1000, text: "1,000달러" },
  EUR: { amount: 1000, text: "1,000유로" },
  CNY: { amount: 10000, text: "1만 위안" },
  CNH: { amount: 10000, text: "1만 위안" },
  THB: { amount: 10000, text: "1만 바트" },
  VND: { amount: 1000000, text: "100만 동" },
};

/** 흔히 바꾸는 큰 금액(표 하나) — 표에 없는 통화는 1,000 단위 (가정) */
export const bigAmount = (code: string): { amount: number; text: string } => BIG[code] ?? { amount: 1000, text: `1,000${unitName(code)}` };

export type FaqCountry = { country: string; name: string; relative: number | null; year: number | null };

/** 그 통화를 쓰는 첫 나라(TRAVEL_COUNTRIES 순서) — 물가 줄이 없으면 relative · year 는 null · 여행지 표에 쓰는 나라가 없으면 null */
export function faqCountry(code: string, rows: { country: string; relative: number; year: number }[] | null): FaqCountry | null {
  const country = countriesOf(code)[0];
  if (!country) return null;
  const row = rows?.find((r) => r.country === country);
  return { country, name: TRAVEL_COUNTRIES[country].name, relative: row?.relative ?? null, year: row?.year ?? null };
}

/** 화면에서 줄로 나눠 그리는 답 (작업 0438) — 결론(신호 없으면 null) + 근거 줄 · value 는 굵게 */
export type FaqAnswer = { verdict: string | null; lines: { label: string; value: string }[] };

/** a 는 한 문단 답(구조화 자료 FAQPage 에도 씀) · answer 가 있으면 화면은 그것을 그림 */
export type CurrencyFaqItem = { q: string; a: string; open: boolean; href: string | null; answer?: FaqAnswer };

/** 결론 — 어느 기간을 본 판단인지 함께 적음 (작업 0619) · 화면(short)은 좁은 폭 한 줄을 위해 짧게 */
const VERDICT: Record<Signal, { lead: string; word: string }> = { cheap: { lead: "네, ", word: "싼 편입니다." }, normal: { lead: "", word: "보통입니다." }, expensive: { lead: "", word: "비싼 편입니다." } };
const verdictOf = (signal: Signal, windowDays: number) => ({ long: `${VERDICT[signal].lead}최근 ${windowDays}일 중에는 ${VERDICT[signal].word}`, short: `최근 ${windowDays}일 중 ${VERDICT[signal].word}` });

/** "지금 싼 편인가요?" 의 답 — 단위가 1 이 아니면(100엔) 오늘 값 앞에 단위를 붙임 · 받지 못한 값의 줄은 뺌 */
function cheapAnswer(code: string, rate: Rate, stats: Stats | null, signal: Signal | null, windowDays: number): { a: string; answer: FaqAnswer } {
  const verdict = signal ? verdictOf(signal, windowDays) : null;
  const today = `${rate.unit === 1 ? "" : `${unitText(code, rate)} `}${won(rate.baseRate)}`;
  const lines = [{ label: "오늘", value: today }];
  let said = `오늘 ${today}입니다.`;
  if (stats) {
    const c = compare(rate, stats);
    lines.push(c.avgGap ? { label: "1년 평균보다", value: `${c.avgGap}음` } : { label: "1년 평균과", value: "거의 같음" });
    lines.push({ label: "1년 최저와", value: c.minGap ? `${c.minGap} 차이` : "같음" });
    said = `오늘 ${today}으로 ${c.avgGap ? `1년 평균보다 ${c.avgGap}습니다.` : "1년 평균과 거의 같습니다."}`;
    if (opposed(signal, c.avgSide)) said = `오늘 ${today}이며, 다만 1년 평균보다는 ${c.avgGap}습니다.`;
  }
  return { a: verdict ? `${verdict.long} ${said}` : said, answer: { verdict: verdict?.short ?? null, lines } };
}

const NONE = "자료 없음";
const SCHEDULE = "평일 12시 이후 수출입은행 값을 받습니다. 베트남 동 · 필리핀 페소 · 대만 달러는 한국은행 ECOS 값을 받습니다. 못 받으면 12:10 ~ 17:40 에 30분마다 다시 시도하고, 주말 · 공휴일은 직전 영업일 값입니다.";

/** 자주 묻는 질문 — 지금 싼 편인가 · 큰 금액은 원화로 얼마 · 쓰는 나라 물가 · 환율은 언제 바뀌나 · 처음 두 개 펼침 · 쓰는 나라가 여행지 표에 없으면 물가 질문만 뺌 */
export function currencyFaq(p: { code: string; name: string; rate: Rate | null; stats: Stats | null; signal: Signal | null; windowDays: number; country: FaqCountry | null }): CurrencyFaqItem[] {
  const big = bigAmount(p.code);
  const r = p.rate;
  const cheap = r ? cheapAnswer(p.code, r, p.stats, p.signal, p.windowDays) : { a: NONE };
  const exchange = r ? `${big.text}${eunNeun(big.text)} 약 ${numberText(Math.round((big.amount * r.baseRate) / r.unit))}원입니다 (${r.date} 매매기준율). 송금 · 현찰은 수수료에 따라 다릅니다.` : NONE;
  const c = p.country;
  const items: Omit<CurrencyFaqItem, "open">[] = [
    { q: `${p.name} 지금 싼 편인가요?`, ...cheap, href: null },
    { q: `${big.text}${eunNeun(big.text)} 원화로 얼마인가요?`, a: exchange, href: null },
    ...(c ? [{ q: `${c.name} 물가는 한국보다 비싼가요?`, a: c.relative !== null && c.year !== null ? priceGapSentence(c.name, c.relative, c.year) : NONE, href: c.relative !== null && c.year !== null ? countryPath(c.country) : null }] : []),
    { q: "오늘 환율은 언제 바뀌나요?", a: SCHEDULE, href: null },
  ];
  return items.map((it, i) => ({ ...it, open: i < 2 }));
}
