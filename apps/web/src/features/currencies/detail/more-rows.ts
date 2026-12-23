// 통화 상세 휴대폰 "더 보기" 줄 목록 (작업 0643) — 자료가 있는 것만
export type DetailRowId = "converter" | "year" | "drivers" | "browse";

export function detailRows({ history, drivers, count }: { history: boolean; drivers: boolean; count: number }): { id: DetailRowId; title: string; note: string }[] {
  return [
    { id: "converter" as const, title: "실제로 바꿀 때", note: "금액을 넣으면 원화로 계산", show: true },
    { id: "year" as const, title: "1년 흐름", note: "기간별 환율 그래프", show: history },
    { id: "drivers" as const, title: "환율과 함께 보는 지표", note: "금리 · 경상수지 · 물가", show: drivers },
    { id: "browse" as const, title: "다른 통화 둘러보기", note: `${count}개 통화 비교`, show: count > 0 },
  ]
    .filter((r) => r.show)
    .map(({ id, title, note }) => ({ id, title, note }));
}
