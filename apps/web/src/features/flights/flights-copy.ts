// /flights(여행 타이밍) 큰 문장 · 작년 대비 카드 (작업 0170 · Figma 03) — 자료가 없으면 "준비 중" · 카드 숨김 (숫자를 지어내지 않음)
import type { Signal } from "@hav/shared/signal";
import type { IndexPoint } from "./travel-index";

// 국제항공료 지수를 받으려다 실패했을 때(작업 0407 · 오류 정의 4번) — 발표 전이라 아직 없는 경우("준비 중")와 나눔 · 기술 이유는 글에 쓰지 않음(로그에만)
export const FLIGHTS_FAILED = {
  headline: "항공료 자료를 받지 못했습니다",
  lead: "통계청 국제항공료 지수로 언제 떠나면 쌀지 봅니다.",
  title: "국제항공료 지수를 아직 받지 못했습니다",
  reason: "받으면 이 자리에 선 그래프 · 3D 비행기 · 작년 대비가 표시됩니다.",
  links: [
    { label: "오늘 환율", href: "/" },
    { label: "여행 물가", href: "/prices" },
    { label: "통화 둘러보기", href: "/currencies" },
  ],
};

export function flightsHeadline(airCheap: number | null, tourCheap: number | null): string {
  // 싼 달이 같으면 한 번만 (작업 0211)
  if (airCheap !== null && airCheap === tourCheap) return `항공료 · 단체여행 모두 ${airCheap}월이 싼 편`;
  if (airCheap !== null && tourCheap !== null) return `항공료는 ${airCheap}월, 단체여행은 ${tourCheap}월이 싼 편`;
  if (airCheap !== null) return `항공료는 ${airCheap}월이 싼 편`;
  if (tourCheap !== null) return `단체여행은 ${tourCheap}월이 싼 편`;
  return "준비 중";
}

/** 판정 경계 ±1% 는 가정 (lead 판단) · 월 자료는 발표가 늦어 "이번 달" 대신 실제 달 이름을 씀 */
const YOY_EDGE = 1;

export function yoyCard(name: string, points: IndexPoint[] | null | undefined): { label: string; value: string; signal: Signal | null; pinText: string } | null {
  if (!points || points.length === 0) return null;
  const latest = [...points].sort((a, b) => a.period.localeCompare(b.period)).at(-1) as IndexPoint;
  const label = `${name} · ${Number(latest.period.slice(5, 7))}월`;
  const value = latest.value.toFixed(1);
  const prev = points.find((p) => p.period === `${Number(latest.period.slice(0, 4)) - 1}${latest.period.slice(4)}`);
  if (!prev || !(prev.value > 0)) return { label, value, signal: null, pinText: "작년 자료 미제공" };
  const yoy = (latest.value / prev.value - 1) * 100;
  const signal: Signal = yoy >= YOY_EDGE ? "expensive" : yoy <= -YOY_EDGE ? "cheap" : "normal";
  return { label, value, signal, pinText: `작년보다 ${yoy >= 0 ? "+" : "-"}${Math.abs(yoy).toFixed(1)}%` };
}

/** years = 평균에 쓴 해 수(받은 자료 그대로 — 24개월이면 2년) · 0 이면 "같은 달 평균" 만 (몇 년인지 지어내지 않음) */
export function cheapMonthsCard(airCheap: number | null, tourCheap: number | null, years = 0): { label: string; value: string; note: "같은 달 평균 기준" } | null {
  // 같은 달이면 한 번만 (작업 0211)
  const months = [...new Set([airCheap, tourCheap].filter((m): m is number => m !== null))].map((m) => `${m}월`);
  if (months.length === 0) return null;
  return { label: years > 0 ? `가장 저렴한 달 (최근 ${years}년 평균)` : "가장 저렴한 달 (같은 달 평균)", value: months.join(" · "), note: "같은 달 평균 기준" };
}
