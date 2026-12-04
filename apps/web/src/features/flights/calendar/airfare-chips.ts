// 도시 칩 한 줄 계산 (작업 0437) — 순수 함수 · 줄바꿈 없이 들어가는 칩만 줄에 두고 나머지는 더보기 판으로
//   줄에 오를 수 있는 것은 처음 8곳(동남아 추가 8곳은 늘 판) · 고른 도시가 판에 있으면 줄 끝 칸을 대신해 보임

/** 동남아 추가 8곳 — 판의 "동남아" 묶음 */
const SEA_ADDED = ["CEB", "DPS", "KUL", "HKT", "CNX", "HAN", "SGN", "CXR"];

/** 줄에 온전히 들어가는 칩 수 — 판에 넣을 것이 없고(extra 0) 전부 들어가면 단추 자리를 빼지 않음 */
export function fitCount(widths: number[], available: number, moreWidth: number, gap = 8, extra = 0): number {
  const total = widths.reduce((sum, w) => sum + w + gap, -gap);
  if (extra === 0 && total <= available) return widths.length;
  let used = -gap;
  let n = 0;
  for (const w of widths) {
    used += w + gap;
    if (used > available - moreWidth - gap) break;
    n++;
  }
  return n;
}

export type ChipLayout = { row: string[]; /** 판 "다른 도시" */ other: string[]; /** 판 "동남아" */ sea: string[] };

/** airports 는 받은 순서 · fit 은 줄에 둘 처음 도시 수 */
export function chipLayout(airports: string[], fit: number, selected: string): ChipLayout {
  const base = airports.filter((a) => !SEA_ADDED.includes(a));
  const sea = airports.filter((a) => SEA_ADDED.includes(a));
  const row = base.slice(0, fit);
  const other = base.slice(fit);
  if (row.includes(selected) || !airports.includes(selected)) return { row, other, sea };
  const pushed = row.slice(-1);
  return { row: [...row.slice(0, -1), selected], other: [...pushed, ...other], sea };
}

export const moreLabel = (count: number, narrow: boolean): { text: string; name: string } => ({ text: narrow ? `+${count} ▼` : `도시 ${count}곳 더 ▼`, name: narrow ? `+${count} · 도시 ${count}곳 더 보기` : `도시 ${count}곳 더 보기` }); // 좁은 화면은 보이는 "+N" 이 이름 앞에 (작업 0471)

export type ChipSizes = { /** airports 와 같은 순서의 칩 폭 */ chips: number[]; /** 줄 전체 폭 */ width: number; /** 더보기 단추 폭 */ more: number };

/** 잰 폭으로 나눔 — 재기 전에는 처음 도시를 모두 줄에 · 대신 들어온 칩이 더 넓어 넘치면 한 칸씩 줄임 */
export function sizedLayout(airports: string[], sizes: ChipSizes | null, selected: string): ChipLayout {
  const base = airports.filter((a) => !SEA_ADDED.includes(a));
  if (!sizes) return chipLayout(airports, base.length, selected);
  const widthOf = (a: string) => sizes.chips[airports.indexOf(a)] ?? 0;
  let fit = fitCount(base.map(widthOf), sizes.width, sizes.more, 8, airports.length - base.length);
  let layout = chipLayout(airports, fit, selected);
  while (fit > 1 && fitCount(layout.row.map(widthOf), sizes.width, sizes.more, 8, 1) < layout.row.length) layout = chipLayout(airports, --fit, selected);
  return layout;
}
