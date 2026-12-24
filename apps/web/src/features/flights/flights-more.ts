// 휴대폰 여행 타이밍 "더 보기" 줄 — 자료가 있는 것만 (작업 0642)
export type FlightsMoreId = "window" | "days" | "week" | "yoy";

const ROWS: { id: FlightsMoreId; title: string; note: string; needs: "window" | "airfare" | "yoy" }[] = [
  { id: "window", title: "달마다 항공료 지수", note: "12달 지수 비교", needs: "window" },
  { id: "days", title: "출발일별 가격", note: "이번 주 날짜별 최저가", needs: "airfare" },
  { id: "week", title: "가장 싼 요일", note: "요일별 평균 · 최대 차이", needs: "airfare" },
  { id: "yoy", title: "작년과 비교", note: "항공료 · 단체여행 · 환율", needs: "yoy" },
];

export function flightsMoreRows(has: { window: boolean; airfare: boolean; yoy: boolean }) {
  return ROWS.filter((r) => has[r.needs]).map(({ id, title, note }) => ({ id, title, note }));
}
