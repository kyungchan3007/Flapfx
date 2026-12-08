// 환율 흐름 좁은 화면(360 미만) 값 (작업 0517 · #699) · 순수 함수 — 선 위 글자 대신 아래 글로 보임
// 값은 받은 일별 값과 넓은 화면이 쓰는 같은 계산만 (평균 · 최고 · 최저 날 · 처음 대비 변화) · 기록이 없으면 null
import { rateText } from "@hav/shared/currency";
import { linePath } from "@/shared/chart/line-path";
import { extremeDays, yearStats } from "../detail/detail-view";
import { dayNumber } from "./chart-axes";
import { changeOf, changeText } from "./periods";

type Day = { date: string; baseRate: number };
type Dot = { x: number; y: number };

/** 선 칸 좌표 — 0 ~ 100 이라 점 위치를 그대로 % 로 씀 */
export const PLOT_BOX = { width: 100, height: 100 } as const;

const MARK = { up: "▲ ", down: "▼ ", flat: "" } as const;
const axisDate = (date: string) => date.slice(2).replaceAll("-", ".");

function changeLine(shown: Day[], label: string) {
  const change = changeOf(shown);
  if (!change) return null;
  const { tone, value } = changeText(change.pct);
  return { kind: tone, text: `${MARK[tone]}${label} 처음보다 ${tone === "flat" ? "거의 그대로" : value}` };
}

export function periodMobileView(shown: Day[], label: string, unit: number, unitText: string) {
  const stats = yearStats(shown);
  const ex = extremeDays(shown);
  const first = shown[0];
  const last = shown.at(-1);
  if (!stats || !ex || !first || !last) return null;
  const { path, dots, yOf } = linePath(
    shown.map((d) => ({ x: dayNumber(d.date), v: d.baseRate })),
    { ...PLOT_BOX, padRatio: 0.08 },
  );
  // 최고 · 최저가 같은 날이면 두 점 모두 뺌 (넓은 화면과 같음)
  const dotOn = (date: string): Dot | null => (ex.max.date === ex.min.date ? null : (dots[shown.findIndex((d) => d.date === date)] ?? null));
  // 단위는 맨 위 작은 글에 한 번 — 값 글에는 반복하지 않음 (270 폭에서 큰 값이 넘치지 않게)
  const value = (v: number) => rateText({ baseRate: v, unit }).value;
  return {
    caption: `${unitText} · 일별 매매기준율`,
    path,
    area: `${path}L${dots.at(-1)!.x},${PLOT_BOX.height}L${dots[0]!.x},${PLOT_BOX.height}Z`,
    dots: { max: dotOn(ex.max.date), min: dotOn(ex.min.date), now: dots.at(-1)! },
    avgY: yOf(stats.avg),
    from: axisDate(first.date),
    to: axisDate(last.date),
    now: { date: last.date.slice(5), value: `${value(last.baseRate)}원` },
    change: changeLine(shown, label),
    stats: [
      { id: "max" as const, name: "최고", value: value(stats.max) },
      { id: "avg" as const, name: "평균", value: value(stats.avg) },
      { id: "min" as const, name: "최저", value: value(stats.min) },
    ],
  };
}

export type PeriodMobileView = NonNullable<ReturnType<typeof periodMobileView>>;
