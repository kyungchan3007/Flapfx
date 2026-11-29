// 작은 통계 (의존 없음)

/** 중간값 — 짝수 개면 가운데 두 값의 평균 · 빈 목록은 null */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const a = [...values].sort((x, y) => x - y);
  return (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2;
}
