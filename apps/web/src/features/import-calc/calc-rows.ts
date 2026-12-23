// 직구 계산 휴대폰 "더 보기" 줄 목록 (작업 0643) — 자료가 있는 것만
import { type MonthPoint, importPriceKpis, importPriceView } from "./import-price/import-price";

export type CalcRowId = "detail" | "import";

/** 실제 가장 최근 수입물가지수의 달 — 지수가 없으면 null */
export function latestIndexMonth(fx: MonthPoint[] | null, price: MonthPoint[] | null): number | null {
  const v = importPriceView(fx, price);
  const period = v.kind === "ready" ? importPriceKpis(v.rows).price?.period : undefined;
  return period ? Number(period.slice(5, 7)) : null;
}

export function calcRows({ rates, month, customs }: { rates: boolean; month: number | null; customs: boolean }): { id: CalcRowId; title: string; note: string; hash?: string }[] {
  return [
    { id: "detail" as const, title: "더 정확하게 (선택)", note: "국제 배송비 · 관세율", hash: undefined, show: rates },
    { id: "import" as const, title: "수입물가와 환율", note: month ? `${month}월 지수와 환율` : "이번 주 과세환율", hash: "customs", show: month !== null || customs },
  ]
    .filter((r) => r.show)
    .map(({ id, title, note, hash }) => ({ id, title, note, hash }));
}
