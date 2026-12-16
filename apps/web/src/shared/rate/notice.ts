// 환율 고시 기준 문구 (작업 0592 · #840) — 통화 상세 · 환전 칸 · 홈 카드가 같이 씀 · 날짜 · 출처는 받은 환율의 것만
import type { FxRate } from "@hav/shared/fx";

type Source = FxRate["source"];
type Dated = Pick<FxRate, "date" | "source">;

export const NOT_LIVE = "실시간 시세 미반영";

/** 출처마다 다른 말 — 수출입은행만 오전 고시 · ECOS(서울외국환중개 작성 · 한국은행 통계)와 예비(해외 중앙은행 공개 환율)에는 "고시" 를 쓰지 않음 */
const WORDS: Record<Source, { basis: string; line: string; card: string }> = {
  koreaexim: { basis: "오전 고시", line: "오전 고시", card: "오전 고시 환율" },
  ecos: { basis: "한국은행 ECOS", line: "", card: "한국은행 환율" },
  frankfurter: { basis: "", line: "", card: "공개 환율" },
};

/** "2026-12-16" → "12-16" */
export const noticeDate = (date: string): string => date.slice(5);

const dated = (date: string, word: string) => [noticeDate(date), word].filter(Boolean).join(" ");

/** 한 줄 답 기준 — "12-16 오전 고시" */
export const noticeBasis = (rate: Dated): string => dated(rate.date, WORDS[rate.source].basis);

/** 출처 줄의 날짜 부분 — 뒤에 출처 이름이 붙음 */
export const noticeSourceLine = (rate: Dated): string => dated(rate.date, WORDS[rate.source].line);

/** 홈 카드 한 줄 */
export const noticeCardLine = (source: Source): string => `${WORDS[source].card} · ${NOT_LIVE}`;
