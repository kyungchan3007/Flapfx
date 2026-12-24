// 휴대폰 예산 여행지 — 본문에 보이는 곳 수와 "더 보기" 줄 (작업 0642)
export const PHONE_CITIES = 5;

export function budgetMoreRows(total: number) {
  if (total <= PHONE_CITIES) return [];
  return [{ id: "all" as const, title: `${total}곳 모두 보기`, note: "예산 안 · 예산을 넘는 곳까지" }];
}
