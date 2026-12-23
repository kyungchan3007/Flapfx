// 휴대폰 홈 "더 보기" 줄 (작업 0642) — 지수가 준비됐을 때 한 줄 · N = 실제 순위의 도시 수 (없으면 "12달 지수")
export function homeMoreRows(ready: boolean, cityCount: number | null) {
  if (!ready) return [];
  return [{ id: "year" as const, title: "항공료가 싼 달", note: cityCount ? `12달 지수 · 도시 ${cityCount}곳` : "12달 지수" }];
}
