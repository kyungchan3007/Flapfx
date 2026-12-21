// 휴대폰(640 미만) 지표 한 줄의 순수 계산 (작업 0629 · #908) — 설명 글 · 작은 그래프 막대 좌표 · 받지 못한 값은 지어내지 않고 빈 값
import type { BarPlot, DriverCard } from "./fx-drivers-view";

/** 줄 설명 — 범례(한국 · 미국)가 있으면 " · " 로 잇고 · 없으면 한 줄 글 · 둘 다 없으면 빈 글 */
export const driverFact = (card: DriverCard): string => (card.legend && card.legend.length > 0 ? card.legend.join(" · ") : (card.fact ?? ""));

/** 작은 그래프 막대 하나 — 0 ~ 100 상자 안 (큰 그래프와 같은 좌표를 줄여 씀) */
export type SparkBar = { x: number; y: number; width: number; height: number; negative: boolean };

/** 칸 폭 중 막대가 차지하는 몫 */
const BAR_SHARE = 0.7;

/** 막대 카드의 작은 그래프 — 칸 폭 = 100 ÷ 칸 수 · x 는 칸 왼쪽 · y · height 는 큰 그래프 값 그대로(0 기준 위아래) · 값이 없는 칸은 건너뛰되 다음 막대의 칸은 그대로 */
export function sparkBars(plot: BarPlot): SparkBar[] {
  const slot = 100 / plot.bars.length;
  return plot.bars.flatMap((bar, i) => (bar ? [{ x: i * slot, y: bar.top, width: slot * BAR_SHARE, height: bar.height, negative: bar.negative }] : []));
}
