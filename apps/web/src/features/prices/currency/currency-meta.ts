// 통화별 여행 물가 페이지 제목 · 설명 · 이동 경로 이름 (작업 0481 · #627)
import { currencyName } from "@hav/shared/currency";
import { objectJosa } from "../bands/currency-filter";

/** "일본 엔(JPY) 쓰는 나라 물가 · Flapfx" · 설명 조사는 통화 이름 받침에 맞춤 */
export function currencyPricesMeta(code: string): { title: string; description: string; crumb: string } {
  const name = currencyName(code);
  return {
    title: `${name}(${code}) 쓰는 나라 물가 · Flapfx`,
    description: `${name}${objectJosa(name)} 쓰는 여행지의 물가를 한국과 비교합니다 — 세계은행 물가 자료 · 오늘 ${name} 환율 신호`,
    crumb: `${name} 쓰는 나라`,
  };
}
