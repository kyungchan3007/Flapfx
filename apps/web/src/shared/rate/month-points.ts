// API 가 월 단위로 묶어 준 환율 → 그래프가 쓰는 달 점 (작업 0616) — 여행 타이밍 · 직구 계산기가 같이 씀

/** period 와 avg 만 옮김 — 반올림 · 정렬 · 평균을 다시 하지 않음 */
export const monthPoints = (points: { period: string; avg: number }[]): { period: string; value: number }[] => points.map((p) => ({ period: p.period, value: p.avg }));
