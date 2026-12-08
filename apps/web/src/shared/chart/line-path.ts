// 작은 선 그림의 SVG 경로 · 점 좌표 (순수 · 작업 0517) — /flights 지표 목록과 통화 기간 그래프 좁은 화면이 함께 씀
// 상자 안에 맞춤: 첫 x 왼쪽 끝 · 마지막 x 오른쪽 끝 · 큰 값이 위 · 값이 모두 같으면 가운데

export type LinePoint = { x: number; v: number };
export type LineBox = {
  width: number;
  height: number;
  /** 위아래에 각각 비울 높이 비율 */
  padRatio?: number;
  /** 이웃 x 차이가 1 이 아니면 선을 끊음 (빠진 달) */
  breakGaps?: boolean;
};

const round = (v: number) => Math.round(v * 10) / 10;

/** points 는 x 오름차순 — 받은 값이 없으면 빈 경로 */
export function linePath(points: LinePoint[], { width, height, padRatio = 0, breakGaps = false }: LineBox): { path: string; dots: { x: number; y: number }[]; yOf: (v: number) => number } {
  const from = points[0]?.x ?? 0;
  const span = (points.at(-1)?.x ?? 0) - from || 1;
  const values = points.map((p) => p.v);
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const pad = height * padRatio;
  const yOf = (v: number) => round(range === 0 ? height / 2 : height - pad - ((v - min) / range) * (height - pad * 2));
  const dots = points.map((p) => ({ x: round(((p.x - from) / span) * width), y: yOf(p.v) }));
  const path = dots.map((d, i) => `${i === 0 || (breakGaps && points[i]!.x - points[i - 1]!.x !== 1) ? "M" : "L"}${d.x},${d.y}`).join("");
  return { path, dots, yOf };
}
