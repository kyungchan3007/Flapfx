// 예산 여행 자주 묻는 질문 (작업 0620) — 순수 함수 · 화면(고른 금액)과 구조화 자료(처음 금액)가 같이 씀 · 값이 없는 문항은 뺌
import type { AirfareCalendar } from "@hav/shared/airfare";
import type { PriceLevels } from "@hav/shared/prices";
import { type BudgetRank, DAYS, DEFAULT_CHIP, DEFAULT_DAILY, manText, rankBudget } from "./budget-rank";

const TAIL = `왕복 항공권 최저가와 ${DAYS}일 체류비를 더한 어림값입니다.`;
const monthDay = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;

function placesAnswer(view: BudgetRank): string | null {
  const cheapest = view.rows[0];
  if (!cheapest || !view.dates) return null;
  if (view.within === 0) return `예산 안에 드는 곳이 없습니다. 가장 싼 곳은 ${cheapest.city}이며 합계는 ${cheapest.totalText}입니다. ${TAIL}`;
  const names = view.inside.slice(0, 3).map((r) => `${r.city} ${r.totalText}`);
  const list = names.length === 1 ? `${names[0]}입니다.` : `가장 싼 곳은 ${names.join(", ")} 순입니다.`;
  return `${monthDay(view.dates.last)} 기준 ${view.within}곳이며, ${list} ${TAIL}`;
}

/** 받은 날이 하루면 그 날 · 여럿이면 "12월 15일부터 17일 사이" (달이 다르면 뒤에도 달을 적음) */
function fetchedText({ first, last }: { first: string; last: string }): string {
  if (first === last) return `${monthDay(first)}에`;
  const end = first.slice(0, 7) === last.slice(0, 7) ? `${Number(last.slice(8, 10))}일` : monthDay(last);
  return `${monthDay(first)}부터 ${end} 사이에`;
}

export function budgetFaq(view: BudgetRank, budget: number, daily: number): { q: string; a: string; open: boolean }[] {
  const places = view.failed ? null : placesAnswer(view);
  const dates = view.failed ? null : view.dates;
  return [
    ...(places ? [{ q: `${manText(budget)}으로 갈 수 있는 해외여행지는 어디인가요?`, a: places }] : []),
    { q: "체류비는 어떻게 계산하나요?", a: `하루 ${manText(daily)}에 나라별 물가 수준을 곱해 ${DAYS}일치를 더합니다. 나라 평균으로 낸 어림값이라 실제와 다를 수 있습니다.` },
    ...(dates ? [{ q: "항공권 가격은 언제 기준인가요?", a: `인천 출발 1주 왕복 최저가이며, ${fetchedText(dates)} 받은 값입니다.` }] : []),
  ].map((it, i) => ({ ...it, open: i < 2 }));
}

/** 페이지를 처음 열었을 때의 문항 (구조화 자료) — budget 이 없으면 /budget 의 기본 금액 */
export function budgetPageFaq(data: { calendar: AirfareCalendar | null; levels: PriceLevels | null }, budget: number = DEFAULT_CHIP.value) {
  return budgetFaq(rankBudget({ ...data, budget, daily: DEFAULT_DAILY }), budget, DEFAULT_DAILY);
}
