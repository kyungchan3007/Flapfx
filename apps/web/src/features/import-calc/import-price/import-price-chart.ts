// 원/달러 · 수입물가지수 그래프에 넘길 값 (작업 0208 · 0312 에 import-price-section.tsx 에서 옮김) · 순수 함수
//   두 값이 모두 있는 첫 달을 100 으로 — 선 모양만 맞춰 비교 (끝 말풍선 숫자는 실제 값)
import { numberText } from "@hav/shared/format";
import { kstDate, monthIndex, periodOfIndex, shortPeriod } from "@hav/shared/date";
import { ongoingText } from "./import-price";

type Row = { period: string; fx: number | null; price: number | null };
type Pt = { x: number; v: number; raw: number; period: string };

/** 가로 눈금 — 처음 · 끝을 포함해 고르게 5개(달이 5개 미만이면 달마다) */
export function monthAxis(first: number, last: number): { x: number; label: string; short: string }[] {
  const n = Math.min(5, last - first + 1);
  return Array.from({ length: n }, (_, i) => {
    const x = n === 1 ? first : Math.round(first + ((last - first) * i) / (n - 1));
    const p = periodOfIndex(x);
    return { x, label: p, short: shortPeriod(p) };
  });
}

const PRICE_COLOR = "var(--hav-band)";
const FX_COLOR = "var(--hav-pin-cheap)";
type End = { value: number; digits: number; unit?: string } | null;

/** 휴대폰 값 목록 한 줄 — color 없음 = 기준(점선) · 받지 못한 값은 "–" */
export type ListRow = { key: "price" | "fx" | "base"; label: string; month: string | null; /** 아직 끝나지 않은 달이면 " · 진행 중" · 아니면 빈 글 */ ongoing: string; value: string; color: string | null };

/** 말풍선과 같은 값 · 달 (작업 0597) */
function listRows({ price, fx, priceEnd, fxEnd, base, today }: { price: Pt[]; fx: Pt[]; priceEnd: End; fxEnd: End; base: string | null; today: string }): ListRow[] {
  const row = (key: "price" | "fx", label: string, pts: Pt[], end: End, color: string): ListRow => ({
    key,
    label,
    month: end ? shortPeriod(pts[pts.length - 1]!.period) : null,
    ongoing: end ? ongoingText(pts[pts.length - 1]!.period, today) : "",
    value: end ? `${numberText(end.value, { minimumFractionDigits: end.digits, maximumFractionDigits: end.digits })}${end.unit ?? ""}` : "–",
    color,
  });
  return [row("price", "수입물가", price, priceEnd, PRICE_COLOR), row("fx", "원/달러", fx, fxEnd, FX_COLOR), ...(base ? [{ key: "base" as const, label: "기준", month: shortPeriod(base), ongoing: "", value: "100", color: null }] : [])];
}

export function importPriceChart(rows: Row[], today: string = kstDate()) {
  const first = rows[0];
  const last = rows[rows.length - 1];
  if (!first || !last) return null;
  const base = rows.find((r) => r.fx !== null && r.price !== null);
  const norm = (key: "fx" | "price"): Pt[] => rows.flatMap((r) => (r[key] !== null && base?.[key] ? [{ x: monthIndex(r.period), v: ((r[key] as number) / (base[key] as number)) * 100, raw: r[key] as number, period: r.period }] : []));
  const fx = norm("fx");
  const price = norm("price");
  const all = [...fx, ...price].map((p) => p.v);
  const range = Math.max(...all) - Math.min(...all) || 1;
  const lo = Math.min(...all) - range * 0.06;
  const hi = Math.max(...all) + range * 0.06;
  const x0 = monthIndex(first.period);
  const x1 = monthIndex(last.period);
  const lastOf = (pts: Pt[]) => pts[pts.length - 1]!;
  const priceEnd = price.length ? { label: `수입물가 ${lastOf(price).period}`, value: lastOf(price).raw, digits: 2 } : null;
  const fxEnd = fx.length ? { label: `원/달러 ${lastOf(fx).period}`, value: Math.round(lastOf(fx).raw), digits: 0, unit: "원" } : null;
  return {
    list: listRows({ price, fx, priceEnd, fxEnd, base: base?.period ?? null, today }),
    base: base?.period ?? null,
    aria: `원/달러 월평균과 수입물가지수 — ${first.period}부터 ${last.period}까지, ${base?.period}을 100으로 맞춤`,
    x: [x0, x1] as [number, number],
    y: { min: lo, max: hi, ticks: Array.from({ length: 6 }, (_, i) => ({ v: lo + ((hi - lo) * i) / 5 })) },
    xTicks: monthAxis(x0, x1),
    series: [
      ...(priceEnd ? [{ id: "price", color: PRICE_COLOR, points: price, area: 0.22, maxStep: 1, end: priceEnd }] : []),
      ...(fxEnd ? [{ id: "fx", color: FX_COLOR, points: fx, area: 0.3, maxStep: 1, end: fxEnd }] : []),
    ],
    refs: base ? [{ v: 100, text: `${base.period} = 100`, short: "= 100", tone: "navy" as const }] : [],
  };
}
