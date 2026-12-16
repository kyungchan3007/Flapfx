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

/** 끝 값 글자 두 개가 겹치지 않는 세로 거리 (그래프 높이 %) */
const LABEL_GAP = 15;
/** 뒤로 이어지는 선에서 글자를 비키는 세로 거리 (그래프 높이 %) */
const LABEL_CLEAR = 8;
/** 선 위아래의 빈 공간 (그래프 높이에서 차지하는 몫) — 보통 · 끝 글자가 그쪽으로 밀려 나가는 그래프만 넓힘 */
const EDGE = 1 / 12;
const LABEL_ROOM = 0.2;

/** 선 여러 개가 같은 눈금 · 빈 칸에서 끊음 · end 는 마지막으로 받은 달 · at 은 달마다의 점 */
export function lineLayout(series: readonly (readonly (number | null)[])[], room: { top?: boolean; bottom?: boolean } = {}) {
  const all = series.flatMap(present);
  const min = all.length ? Math.min(...all) : 0;
  const max = all.length ? Math.max(...all) : 0;
  const above = room.top ? LABEL_ROOM : EDGE;
  const below = room.bottom ? LABEL_ROOM : EDGE;
  const total = (max - min) / (1 - above - below);
  const lo = max === min ? min - 0.5 : min - total * below;
  const hi = max === min ? max + 0.5 : max + total * above;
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


type LabelEnd = { y: number; next: number | null } | null;

/**
 * 끝 값 글자의 세로 자리(경계 맞춤 전) — 가로는 끝 점 옆 (작업 0595)
 * 끝 점 뒤로 선이 이어지면 다음 값이 오를 때 아래 · 내릴 때 위로 비킴
 * 두 글자가 겹치면 비키지 않은 쪽을 비킨 글자 너머(선 반대쪽)로 보냄
 * next = 끝 점 뒤에서 처음으로 높이가 달라지는 점의 y · 끝 점과 같으면 평평하게 이어짐 · null 이면 이어지지 않음
 */
export function freeLabelYs(ends: readonly LabelEnd[]): (number | null)[] {
  const own = ends.map((e) => {
    if (!e || e.next === null) return 0;
    return e.next < e.y ? LABEL_CLEAR : -LABEL_CLEAR;
  });
  const [a, b] = ends;
  if (!a || !b) return ends.map((e, i) => (e ? e.y + own[i]! : null));
  // 이어지지 않는 글자도 끝 점이 가까우면 지나가는 선을 함께 비킴
  const near = Math.abs(a.y - b.y) < LABEL_GAP;
  const shift = own.map((s, i) => (s || !near ? s : own[1 - i]!));
  const at = [a.y + shift[0]!, b.y + shift[1]!];
  if (Math.abs(at[0]! - at[1]!) >= LABEL_GAP) return at;
  // 비킨 쪽이 같으면(한쪽만 비켜도) 점에 가까운 글자는 두고 다른 글자를 선 반대쪽 바깥으로
  const way = Math.sign(shift[0]!) || Math.sign(shift[1]!);
  if (way && Math.sign(shift[0]!) !== -Math.sign(shift[1]!)) {
    let kept = way * at[0]! <= way * at[1]! ? 0 : 1;
    if (!shift[1 - kept]) kept = 1 - kept;
    at[1 - kept] = at[kept]! + way * LABEL_GAP;
    return at;
  }
  const [top, low] = a.y <= b.y ? [0, 1] : [1, 0];
  const middle = (at[top]! + at[low]!) / 2;
  at[top] = middle - LABEL_GAP / 2;
  at[low] = middle + LABEL_GAP / 2;
  return at;
}

/** 그래프 안(0 ~ 100)으로 — 두 글자는 간격을 둔 채 함께 옮김 (안전장치) */
export function endLabelYs(ends: readonly LabelEnd[]): (number | null)[] {
  const at = freeLabelYs(ends);
  const shown = at.filter((y) => y !== null);
  const inside = Math.max(0, -Math.min(...shown)) - Math.max(0, Math.max(...shown) - 100);
  return at.map((y) => (y === null ? null : y + inside));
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
