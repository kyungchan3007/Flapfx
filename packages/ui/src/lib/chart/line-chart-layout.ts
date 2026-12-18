// 선 그래프 배치 — 여백 · 눈금 · 선 모양 · 끝 말풍선 자리 · 시간표 (작업 0216 · 0312 에 line-chart.tsx 에서 옮김) · 순수 함수
import type { ReactNode } from "react";
import { breakRuns, chartSchedule, fmtNum, monotonePath, stackBubbles, textWidth } from "./line-chart";
import { thinRun } from "./thin-points";

export type ChartSeries = {
  id: string;
  /** CSS 색 (토큰 var(--hav-…)) */
  color: string;
  points: { x: number; v: number }[];
  axis?: "y" | "y2";
  /** 선 아래 면의 진하기(0~1) · 없으면 면 없음 */
  area?: number;
  /** 점선 모양 (예 "6 6") */
  dash?: string;
  width?: number;
  /** 가로 간격이 이보다 크면 선을 끊음(없는 달을 잇지 않음) */
  maxStep?: number;
  /** 선 끝 말풍선 — 이름 · 숫자(카운트업) */
  end?: { label: string; value: number; digits?: number; unit?: string };
};
export type ChartMark = { series: string; index: number; kind: "max" | "min"; text: string; short?: string; place: "top" | "below" | "left"; tone: "red" | "sun" | "navy" };
export type ChartRef = { v: number; axis?: "y" | "y2"; text: string; short?: string; at?: "left" | "right"; tone?: "sub" | "navy" };
export type ChartTick = { v: number; t?: string; s?: string; on?: boolean };

export type LineChartProps = {
  aria: string;
  /** 가로 값의 처음 · 끝 (달 번호 · 날짜 시각 등 숫자) */
  x: [number, number];
  y: { min: number; max: number; ticks: ChartTick[] };
  y2?: { min: number; max: number };
  xTicks: { x: number; label: string; short?: string }[];
  series: ChartSeries[];
  marks?: ChartMark[];
  refs?: ChartRef[];
  height?: number;
  heightPhone?: number;
  pad?: { l?: number; r?: number; t?: number; b?: number };
  padPhone?: { l?: number; r?: number; t?: number; b?: number };
  /** 이 선만 또렷하게 (나머지는 옅게) — 범례 칩을 눌렀을 때 */
  focus?: string | null;
  className?: string;
  /** 휴대폰 모양의 선 끝 — "bubble"(기본 · 큰 숫자 말풍선) · "dot"(작은 점만 · 좌우 여백 같음 · 값은 쓰는 쪽이 그래프 밖에 · 작업 0597) */
  phoneEnd?: "bubble" | "dot";
  /** 그래프 카드 안 아래에 놓을 것 */
  footer?: ReactNode;
  /** 처음 움직임 없이 · 움직이는 중이면 끊고 바로 최종 모양 (작업 0617) */
  still?: boolean;
};

/** 휴대폰(폭 < 560) · 넓은 화면의 크기 값 (작업 0586 에 line-chart.tsx 에서 옮김) */
export const PHONE = {
  pad: { l: 48, r: 70, t: 40, b: 30 },
  /** 끝 말풍선 큰 숫자 크기 · 좌우 안쪽 여백 합 · 높이 · 오른쪽 여백에 더하는 값 */
  numSize: 15,
  endPad: 16,
  endH: 26,
  endMargin: 18,
  xTickDy: 19,
  lineWidth: 2.6,
  /** 최고 · 최저 점 · 꼬리표 (markTextSize 는 글 폭을 어림할 때의 크기) */
  markHaloR: 9,
  markDotR: 5,
  markTextSize: 11,
  markH: 22,
  /** 끝 점 · 말풍선 */
  endHaloR: 10,
  endDotR: 6,
  bubbleGap: 12,
  bubbleRx: 8,
  valueDx: 8,
  valueDy: 18,
};
export const WIDE: typeof PHONE = {
  pad: { l: 62, r: 150, t: 44, b: 36 },
  numSize: 22,
  endPad: 24,
  endH: 50,
  endMargin: 26,
  xTickDy: 21,
  lineWidth: 3.2,
  markHaloR: 11,
  markDotR: 6.5,
  markTextSize: 12,
  markH: 24,
  endHaloR: 13,
  endDotR: 7.5,
  bubbleGap: 16,
  bubbleRx: 12,
  valueDx: 12,
  valueDy: 40,
};
export const sizes = (phone: boolean) => (phone ? PHONE : WIDE);

/** data-reveal 글 — 최종은 "1" · 가운데는 소수 3자리 */
export function revealText(n: number): string {
  if (n >= 1) return "1";
  return n <= 0 ? "0" : n.toFixed(3);
}

/** 또렷하게 고른 선이 있으면 나머지는 옅게 */
export const focusOpacity = (focus: string | null, id: string, dim: number) => (focus && focus !== id ? dim : 1);

/** 값 눈금 글의 세로 밀기 — 아랫줄 글이 있으면 위로 */
export const yTickDy = (showSub: boolean) => (showSub ? -2 : 4);

/** 날짜 눈금 글 자리 — 처음 · 끝이 칸 가장자리에 붙으면 4px 밖으로 밀고 안쪽을 향해 씀 */
export function xTickPos({ x, k, count, L, R }: { x: number; k: number; count: number; L: number; R: number }): { x: number; anchor: "start" | "middle" | "end" } {
  if (k === 0 && x - L < 24) return { x: x - 4, anchor: "start" };
  if (k === count - 1 && R - x < 24) return { x: x + 4, anchor: "end" };
  return { x, anchor: "middle" };
}

/** 최고 · 최저 꼬리표의 점 기준 자리 */
export function markTagPos({ place, tw, th }: { place: ChartMark["place"]; tw: number; th: number }): { tx: number; ty: number } {
  if (place === "left") return { tx: -tw - 14, ty: -th / 2 };
  return { tx: -tw / 2, ty: place === "below" ? 14 : -14 - th };
}

/** 꼬리표 가로 자리 — 그래프 안 · 같은 높이에 걸치는 끝 값 상자의 왼쪽 − 6 까지만 · bubbles = 끝 값 상자의 왼쪽 위 · 높이 */
export function markTagX({ tx, ty, tw, th, pt, W, bubbles }: { tx: number; ty: number; tw: number; th: number; pt: { x: number; y: number }; W: number; bubbles: { x: number; y: number; h: number }[] }): number {
  const top = pt.y + ty;
  const bottom = top + th;
  const limit = bubbles.reduce((min, b) => (bottom > b.y - 2 && top < b.y + b.h + 2 ? Math.min(min, b.x - 6) : min), W - 4);
  return Math.max(4 - pt.x, Math.min(limit - pt.x - tw, tx));
}

/** 끝 값 상자 자리 — elbow: 점과 높이가 벌어져 꺾은 선으로 이음 */
export function endBubblePos({ last, cy, h, gap }: { last: { x: number; y: number }; cy: number; h: number; gap: number }) {
  return { bx: last.x + gap, by: cy - h / 2, elbow: Math.abs(cy - last.y) > 4 };
}

/** 기준선 · 꼬리표 글 색 */
export const refColor = (tone: ChartRef["tone"]) => (tone === "navy" ? "var(--hav-pin-ink)" : "var(--hav-pin-line)");

/** 기준선 꼬리표 가로 자리 */
export const refLabelX = ({ at, L, R, tw }: { at: ChartRef["at"]; L: number; R: number; tw: number }) => (at === "right" ? R - tw - 4 : L + 6);

type Drawn = { key: string; runs: { x: number; y: number }[][]; d: string };
/** 그리는 선 기억 — 움직이는 동안 프레임마다 다시 계산하지 않음 · points 배열마다 마지막 것 하나 */
const drawnByPoints = new WeakMap<ChartSeries["points"], Drawn>();

/** 끊긴 구간마다 점을 줄인 선과 그 모양 — key 는 좌표를 정하는 값 전부 · pts 는 줄이지 않은 화면 좌표 */
function drawnLine(points: ChartSeries["points"], key: string, pts: { x: number; y: number }[], step: number): Drawn {
  const old = drawnByPoints.get(points);
  if (old?.key === key) return old;
  const runs = breakRuns(pts, step).map(thinRun);
  const drawn = { key, runs, d: runs.map((r) => monotonePath(r.map((p) => [p.x, p.y]))).join("") };
  drawnByPoints.set(points, drawn);
  return drawn;
}

/** 그래프 칸 너비 — 좁아도 280 */
export const chartWidth = (measured: number) => Math.max(280, measured);

export function lineChartLayout({ W, x: xr, y, y2, xTicks, series, marks = [], height = 400, heightPhone = 320, pad, padPhone, phoneEnd }: Pick<LineChartProps, "x" | "y" | "y2" | "xTicks" | "series" | "marks" | "height" | "heightPhone" | "pad" | "padPhone" | "phoneEnd"> & { W: number }) {
  const phone = W < 560;
  const H = phone ? heightPhone : height;
  const z = sizes(phone);
  const pp = { ...z.pad, ...(phone ? padPhone : pad) };

  // 끝 말풍선 크기 — 글자 폭을 어림해 오른쪽 여백을 정함
  const { numSize } = z;
  const ends = series
    .filter((s) => s.end && s.points.length > 0)
    .map((s) => {
      const e = s.end as NonNullable<ChartSeries["end"]>;
      const numTxt = fmtNum(e.value, e.digits ?? 0) + (e.unit ?? "");
      const nw = textWidth(numTxt, numSize, true);
      const cw = phone ? 0 : textWidth(e.label, 12, true);
      return { s, e, numTxt, w: Math.ceil(Math.max(nw, cw)) + z.endPad, h: z.endH };
    });
  const maxEnd = ends.reduce((a, b) => Math.max(a, b.w), 0);
  const L = pp.l;
  // 끝 점만 그리는 모양은 말풍선 자리가 없어 오른쪽 여백 = 왼쪽
  const dotEnd = phone && phoneEnd === "dot";
  const R = W - (dotEnd ? L : Math.max(pp.r, maxEnd + z.endMargin));
  const T = pp.t;
  const B = H - pp.b;
  const PW = R - L;
  const PH = B - T;
  const X = (v: number) => L + (xr[1] === xr[0] ? 0.5 : (v - xr[0]) / (xr[1] - xr[0])) * PW;
  const mkY = (ax: { min: number; max: number }) => (v: number) => B - (ax.max === ax.min ? 0.5 : (v - ax.min) / (ax.max - ax.min)) * PH;
  const Y = mkY(y);
  const Y2 = y2 ? mkY(y2) : Y;
  const yOf = (axis?: "y" | "y2") => (axis === "y2" ? Y2 : Y);

  const shapes = series.map((s, k) => {
    const Ys = yOf(s.axis);
    const pts = s.points.map((p) => ({ x: X(p.x), y: Ys(p.v) }));
    const step = s.maxStep === undefined ? Number.POSITIVE_INFINITY : (s.maxStep / (xr[1] - xr[0] || 1)) * PW + 0.5;
    const ax = s.axis === "y2" && y2 ? y2 : y;
    const { runs, d } = drawnLine(s.points, [xr[0], xr[1], ax.min, ax.max, L, PW, B, PH, s.maxStep].join(), pts, step);
    return { s, k, pts, runs, d, minY: Math.min(...pts.map((p) => p.y), B) };
  });
  // 최고 · 최저 점이 나타나는 때 = 선 머리(왼쪽 → 오른쪽 · 가로 비율)가 그 자리를 지날 때
  const marksBySeries = shapes.map((sh) => marks.filter((m) => m.series === sh.s.id && sh.pts[m.index]));
  // 날짜 눈금 — 글자끼리 겹치면 끝쪽부터 남기고 사이를 건너뜀 (처음 · 끝은 늘 남김)
  const labelOf = (t: { label: string; short?: string }) => (phone && t.short ? t.short : t.label);
  const xt = thinTicks(xTicks.map((t) => ({ ...t, w: textWidth(labelOf(t), 12) + 10 })), (v) => X(v));
  const sched = chartSchedule({
    series: shapes.map((sh, k) => ({ marks: marksBySeries[k].map((m) => (sh.pts[m.index].x - L) / PW), area: sh.s.area !== undefined })),
  });
  const placedEnds = ends.map((en) => {
    const k = shapes.findIndex((q) => q.s.id === en.s.id);
    return { en, k, last: shapes[k]?.pts[shapes[k].pts.length - 1] };
  });
  const cy = stackBubbles(
    placedEnds.map((p) => p.last?.y ?? 0),
    placedEnds.map((p) => p.en.h),
    H,
    6,
  );
  return { phone, dotEnd, H, pp, L, R, T, B, PW, PH, X, Y, Y2, yOf, ends, shapes, marksBySeries, labelOf, xt, sched, placedEnds, cy, numSize };
}

/** 눈금 솎기 — 끝(오른쪽)에서부터 글자 칸이 이웃과 겹치지 않는 것만 남김 · 처음은 늘 남김(겹치면 바로 안쪽 것을 뺌) */
function thinTicks<T extends { x: number; w: number }>(ticks: T[], px: (x: number) => number): T[] {
  if (ticks.length <= 2) return ticks;
  const sorted = [...ticks].sort((a, b) => a.x - b.x);
  const first = sorted[0];
  const kept: T[] = [sorted[sorted.length - 1]];
  for (let i = sorted.length - 2; i >= 1; i--) {
    const t = sorted[i];
    const edge = kept[kept.length - 1];
    if (px(edge.x) - px(t.x) >= (edge.w + t.w) / 2 && px(t.x) - px(first.x) >= (first.w + t.w) / 2) kept.push(t);
  }
  kept.push(first);
  return kept.reverse();
}
