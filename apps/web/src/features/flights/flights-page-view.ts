// 여행 타이밍 페이지 값 (작업 0170 · 0218 · 0312 에 flights-page.tsx 에서 옮김) · 순수 함수 — 자료가 없으면 "준비 중"(지어내지 않음)
import { koreaMonth } from "@/shared/airfare/airfare";
import { FLIGHTS_FAILED, cheapMonthsCard, flightsHeadline } from "./flights-copy";
import { flightsFaq } from "./flights-faq";
import { flightsBoard, stripStats } from "./flights-view";
import { averageYears, cheapMonth, type IndexPoint } from "./travel-index";

export type TravelItem = { key: string; name: string; points: IndexPoint[] | null };

/** failed — 국제항공료 지수를 받으려다 실패함(발표 전이라 아직 없는 것과 다름) · 기본 false */
export function flightsPageView(travel: TravelItem[], fxMonthly: IndexPoint[], failed = false, now: Date = new Date()) {
  const air = travel.find((t) => t.key === "air-fare")?.points ?? null;
  const tour = travel.find((t) => t.key === "package-tour")?.points ?? null;
  const airCheap = air ? cheapMonth(air) : null;
  const tourCheap = tour ? cheapMonth(tour) : null;
  const ready = !!air && air.length > 1;
  /** 그래프 · 탑승권은 국제항공료가 두 달 이상일 때만 */
  const graphAir = ready ? air : null;
  return {
    air,
    /** 사이트를 만든 시각의 한국 시간 달 — 홈 12달 막대와 같음 */
    nowMonth: koreaMonth(now),
    graphAir,
    tour,
    ready,
    headline: failed && !ready ? FLIGHTS_FAILED.headline : flightsHeadline(airCheap, tourCheap),
    failed: failed && !ready,
    cheaps: cheapMonthsCard(airCheap, tourCheap, Math.max(averageYears(air ?? []), averageYears(tour ?? []))),
    board: ready ? flightsBoard({ airCheap, tourCheap, air, tour }) : null,
    strip: ready ? stripStats(air, fxMonthly) : null,
    faq: flightsFaq(air, tour),
  };
}
