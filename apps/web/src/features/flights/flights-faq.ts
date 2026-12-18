// 여행 타이밍 자주 묻는 질문 (작업 0620) — 순수 함수 · 화면과 구조화 자료(FAQPage)가 같이 씀 · 값이 없는 문항은 뺌
import { monthlyAverages } from "@hav/shared/travel";
import { latestNumbers } from "./flights-view";
import { type IndexPoint, averageYears, cheapMonth } from "./travel-index";

/** 숫자 뒤 "으로 · 로" — 마지막 숫자를 읽은 소리 (영 · 삼 · 육은 "으로") */
const euro = (digits: string) => (/[036]$/.test(digits) ? "으로" : "로");

/** "통계청 ○○ 지수의 최근 N년 같은 달 평균으로 보면 (자료가 있는 달 중) M월이 가장 낮습니다." — 달을 고를 수 없으면 null */
function cheapSentence(name: string, points: IndexPoint[] | null): string | null {
  const month = points ? cheapMonth(points) : null;
  if (!points || month === null) return null;
  const among = Object.keys(monthlyAverages(points)).length < 12 ? "자료가 있는 달 중 " : "";
  return `통계청 ${name} 지수의 최근 ${averageYears(points)}년 같은 달 평균으로 보면 ${among}${month}월이 가장 낮습니다.`;
}

function yearSentence(air: IndexPoint[] | null): string | null {
  const now = latestNumbers(air);
  if (!now || now.yoy === null) return null;
  const value = now.value.toFixed(1);
  const gap = Math.abs(now.yoy).toFixed(1);
  const moved = now.yoy > 0 ? "올랐습니다" : "내렸습니다";
  const change = gap === "0.0" ? "작년 같은 달과 거의 같습니다" : `작년 같은 달보다 ${gap}% ${moved}`;
  return `${now.period.slice(0, 4)}년 ${now.month}월 국제항공료 지수는 ${value}${euro(value)}, ${change}. 2020년 평균을 100으로 본 값입니다.`;
}

export function flightsFaq(air: IndexPoint[] | null, tour: IndexPoint[] | null): { q: string; a: string; open: boolean }[] {
  const airCheap = cheapSentence("국제항공료", air);
  const year = yearSentence(air);
  const tourCheap = cheapSentence("해외단체여행비", tour);
  return [
    ...(airCheap ? [{ q: "항공권은 몇 월이 가장 싼가요?", a: `${airCheap} 지수는 물가의 흐름이며 실제 항공권 요금이 아닙니다.` }] : []),
    ...(year ? [{ q: "국제항공료는 작년보다 올랐나요?", a: year }] : []),
    ...(tourCheap ? [{ q: "해외단체여행비는 언제 싼가요?", a: `${tourCheap} 실제 상품 가격이 아니라 물가지수입니다.` }] : []),
  ].map((it, i) => ({ ...it, open: i < 2 }));
}
