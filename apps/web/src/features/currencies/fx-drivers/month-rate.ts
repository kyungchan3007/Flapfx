// 말풍선의 원/달러 — 달마다 마지막 고시일 값 (작업 0536) · 기록이 없는 달은 값을 만들지 않음
export function monthRates(history: readonly { date: string; baseRate: number }[]): Map<string, number> {
  const last = new Map<string, { date: string; rate: number }>();
  for (const { date, baseRate } of history) {
    const month = date.slice(0, 7);
    const cur = last.get(month);
    if (!cur || date > cur.date) last.set(month, { date, rate: baseRate });
  }
  return new Map([...last].map(([month, v]) => [month, v.rate]));
}
