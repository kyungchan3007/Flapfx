// 여행 물가 휴대폰 "더 보기" 줄 목록 (작업 0643) — 자료가 있는 것만
export type PriceRowId = "budget" | "bands";

export function priceRows({ budget, bands }: { budget: boolean; bands: boolean }): { id: PriceRowId; title: string; note: string; hash?: string }[] {
  return [
    { id: "budget" as const, title: "여행 하루 예산", note: "나라 · 일수로 계산", hash: "budget", show: budget },
    { id: "bands" as const, title: "싼 곳 · 비슷한 곳 · 비싼 곳", note: "한국 물가 = 100 기준으로 나눔", hash: undefined, show: bands },
  ]
    .filter((r) => r.show)
    .map(({ id, title, note, hash }) => ({ id, title, note, hash }));
}
