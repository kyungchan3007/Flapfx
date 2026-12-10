// 그래프 좌표 — 0 ~ 100 · 위가 0 (순수 · 작업 0536) · 빈 칸(null)은 그리지 않음

export type Point = { x: number; y: number };
export type Tick = { value: number; y: number };
export type Bar = { top: number; height: number; negative: boolean };

const present = (values: readonly (number | null)[]) => values.filter((v): v is number => v !== null);
const NICE = [1, 2, 2.5, 5];
/** 1 · 2 · 2.5 · 5 × 10ⁿ — 작은 것부터 */
const niceSteps = Array.from({ length: 12 }, (_, i) => 10 ** (i - 3)).flatMap((p) => NICE.map((n) => Number((n * p).toPrecision(2))));

/** 구간 안의 눈금 값 2 ~ 3개 */
function tickValues(lo: number, hi: number): number[] {
  let finer: number[] = [];
  for (const step of niceSteps) {
    const first = Math.ceil(lo / step - 1e-9);
    const count = Math.floor(hi / step + 1e-9) - first + 1;
    if (count > 50) continue;
    const ticks = Array.from({ length: Math.max(count, 0) }, (_, i) => Number(((first + i) * step).toFixed(6)));
    if (ticks.length <= 3) return ticks.length >= 2 || finer.length === 0 ? ticks : [finer[0]!, finer.at(-1)!];
    finer = ticks;
  }
  return finer.slice(0, 3);
}

/** 선 여러 개가 같은 눈금 · 빈 칸에서 끊음 · end 는 마지막으로 받은 달 · at 은 달마다의 점 */
export function lineLayout(series: readonly (readonly (number | null)[])[]) {
  const all = series.flatMap(present);
  const min = all.length ? Math.min(...all) : 0;
  const max = all.length ? Math.max(...all) : 0;
  const pad = max === min ? 0.5 : (max - min) * 0.1;
  const lo = min - pad;
  const hi = max + pad;
  const yOf = (v: number) => ((hi - v) / (hi - lo)) * 100;
  const lines = series.map((values) => {
    const at = values.map((v, i): Point | null => (v === null ? null : { x: values.length > 1 ? (i / (values.length - 1)) * 100 : 100, y: yOf(v) }));
    const path = at
      .map((p, i) => {
        if (!p) return "";
        if (at[i - 1]) return `L${p.x},${p.y}`;
        return `M${p.x},${p.y}${at[i + 1] ? "" : "h0"}`; // 앞뒤가 빈 한 점도 둥근 끝으로 보임
      })
      .join("");
    return { path, end: at.findLast((p) => p !== null) ?? null, at };
  });
  const ticks: Tick[] = all.length ? tickValues(lo, hi).map((value) => ({ value, y: yOf(value) })) : [];
  return { lines, ticks };
}

/** 두 선 사이 칠 — 둘 다 있는 달이 이어지는 구간마다 */
export function bandPath(a: readonly (Point | null)[], b: readonly (Point | null)[]): string {
  const runs: [Point, Point][][] = [[]];
  a.forEach((p, i) => {
    const q = b[i];
    if (p && q) runs.at(-1)!.push([p, q]);
    else runs.push([]);
  });
  return runs
    .filter((run) => run.length > 1)
    .map((run) => `M${[...run.map(([p]) => p), ...run.map(([, q]) => q).reverse()].map((p) => `${p.x},${p.y}`).join("L")}Z`)
    .join("");
}

/** 0 기준 막대 — 양수는 위 · 음수는 아래 · 위아래에 끝 값 글자가 들어갈 여유 10% */
export function barLayout(values: readonly (number | null)[]) {
  const all = present(values);
  const top = Math.max(0, ...all) * 1.1;
  const bottom = Math.min(0, ...all) * 1.1;
  const span = top - bottom || 1;
  const yOf = (v: number) => ((top - v) / span) * 100;
  const zero = top === 0 && bottom === 0 ? 100 : yOf(0);
  const bars = values.map((v): Bar | null => (v === null ? null : { top: v > 0 ? yOf(v) : zero, height: (Math.abs(v) / span) * 100, negative: v < 0 }));
  // 0 과, 양쪽에서 가장 큰 보기 좋은 값 — 0 선에 너무 붙는 쪽은 글자가 겹쳐 뺌
  const side = (max: number) => niceSteps.findLast((s) => s <= max);
  const marks = [side(Math.max(0, ...all)), ...[side(-Math.min(0, ...all))].map((s) => s && -s)];
  const ticks: Tick[] = all.length ? [0, ...marks.filter((v): v is number => !!v && Math.abs(v) / span >= 0.25)].map((value) => ({ value, y: value === 0 ? zero : yOf(value) })) : [];
  return { bars, zero, ticks };
}
