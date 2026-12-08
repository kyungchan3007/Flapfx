// /flights 좁은 화면(360 미만) 지표 목록의 순수 계산 (작업 0516 · #698) — 겹친 그래프 대신 지표마다 한 줄
// 값은 받은 자료 그대로 — 자료가 없는 지표는 줄을 만들지 않고 · 빠진 달은 선을 끊음 (숫자를 지어내지 않음)
import { monthIndex } from "@hav/shared/date";
import { numberText } from "@hav/shared/format";
import type { Signal } from "@hav/shared/signal";
import { yoyCard } from "../flights-copy";
import type { IndexPoint } from "../travel-index";
import type { SeriesId } from "./flights-graph-view";

export type MetricChange = { kind: "up" | "down" | "flat" | "none"; text: string };
export type MetricRow = { id: SeriesId; name: string; value: string; change: MetricChange | null; note: string | null; spark: string };
export type MetricCheap = { label: string; value: string; note: string };

const SPARK_MONTHS = 24;
export const SPARK_BOX = { width: 100, height: 36 } as const;

const sorted = (points: IndexPoint[]) => [...points].sort((a, b) => a.period.localeCompare(b.period));
const round = (v: number) => Math.round(v * 10) / 10;

/** 최근 24개월(받은 만큼) 값의 SVG 경로 — SPARK_BOX 안에 맞춤 · 빠진 달은 끊음 · 값이 하나 이하면 빈 글 */
export function sparkPath(points: IndexPoint[]): string {
  const all = sorted(points).map((p) => ({ x: monthIndex(p.period), v: p.value }));
  const recent = all.filter((p) => p.x > (all.at(-1)?.x ?? 0) - SPARK_MONTHS);
  if (recent.length < 2) return "";
  const from = recent[0]!.x;
  const span = recent.at(-1)!.x - from || 1;
  const min = Math.min(...recent.map((p) => p.v));
  const range = Math.max(...recent.map((p) => p.v)) - min;
  const y = (v: number) => (range === 0 ? SPARK_BOX.height / 2 : SPARK_BOX.height - ((v - min) / range) * SPARK_BOX.height);
  return recent.map((p, i) => `${i > 0 && p.x - recent[i - 1]!.x === 1 ? "L" : "M"}${round(((p.x - from) / span) * SPARK_BOX.width)},${round(y(p.v))}`).join("");
}

const CHANGE: Record<Signal, { kind: MetricChange["kind"]; mark: string }> = {
  expensive: { kind: "up", mark: "▲ " },
  cheap: { kind: "down", mark: "▼ " },
  normal: { kind: "flat", mark: "" },
};

/** 지수 한 줄 — 이름 · 값 · 작년 대비는 넓은 화면 오른쪽 칸(yoyCard)과 같은 값 · 같은 기준선 */
function indexRow(id: SeriesId, name: string, points: IndexPoint[] | null): MetricRow | null {
  const card = yoyCard(name, points);
  if (!card || !points) return null;
  const change: MetricChange = card.signal ? { kind: CHANGE[card.signal].kind, text: `${CHANGE[card.signal].mark}${card.pinText}` } : { kind: "none", text: card.pinText };
  return { id, name: card.label, value: card.value, change, note: null, spark: sparkPath(points) };
}

function fxRow(fx: IndexPoint[]): MetricRow | null {
  const latest = sorted(fx).at(-1);
  if (!latest) return null;
  return { id: "fx", name: `원/달러 · ${Number(latest.period.slice(5, 7))}월 평균`, value: `${numberText(Math.round(latest.value))}원`, change: null, note: "최근 2년 흐름", spark: sparkPath(fx) };
}

export function metricRows(air: IndexPoint[] | null, tour: IndexPoint[] | null, fx: IndexPoint[]): MetricRow[] {
  return [indexRow("air", "국제항공료", air), indexRow("tour", "해외단체여행비", tour), fxRow(fx)].filter((r): r is MetricRow => r !== null);
}

/** 좁은 화면 숫자판 — 달이 둘이면 첫 달(국제항공료 기준)만 */
export function metricCheap(cheaps: MetricCheap | null): MetricCheap | null {
  return cheaps && { label: cheaps.label, value: cheaps.value.split(" · ")[0]!, note: cheaps.note };
}
