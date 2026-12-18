// 도시 칩 한 줄 계산 (작업 0437) — 순수 함수 · 줄바꿈 없이 들어가는 칩만 줄에 두고 나머지는 더보기 판으로
//   줄에 오를 수 있는 것은 처음 8곳(동남아 추가 8곳은 늘 판) · 고른 도시는 맨 앞으로 오고 나머지는 한 칸씩 뒤로 (작업 0615)

import { pushFront } from "@/shared/chips/push-front";

/** 동남아 추가 8곳 — 판의 "동남아" 묶음 */
const SEA_ADDED = ["CEB", "DPS", "HKT", "CNX", "HAN", "SGN", "CXR"];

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

/** 줄 순서 — 고른 순서(받은 도시만) 다음에 아직 안 고른 처음 도시(받은 순서) */
function rowOrder(airports: string[], picked: string[]): string[] {
  const first = picked.filter((a) => airports.includes(a));
  return [...first, ...airports.filter((a) => !SEA_ADDED.includes(a) && !first.includes(a))];
}

/** airports 는 받은 순서 · fit 은 줄에 둘 칩 수 · picked 는 고른 순서(최근이 앞) · 줄에 없는 도시는 원래 묶음으로 */
export function chipLayout(airports: string[], fit: number, picked: string[]): ChipLayout {
  const row = rowOrder(airports, picked).slice(0, fit);
  const rest = airports.filter((a) => !row.includes(a));
  return { row, other: rest.filter((a) => !SEA_ADDED.includes(a)), sea: rest.filter((a) => SEA_ADDED.includes(a)) };
}

export const moreLabel = (count: number, narrow: boolean): { text: string; name: string } => ({ text: narrow ? `+${count} ▼` : `도시 ${count}곳 더 ▼`, name: narrow ? `+${count} · 도시 ${count}곳 더 보기` : `도시 ${count}곳 더 보기` }); // 좁은 화면은 보이는 "+N" 이 이름 앞에 (작업 0471)

export type ChipSizes = { /** airports 와 같은 순서의 칩 폭 */ chips: number[]; /** 줄 전체 폭 */ width: number; /** 더보기 단추 폭 */ more: number };

/** 잰 폭으로 나눔 — 줄 순서의 칩 폭으로 셈 · 적어도 1칸 · 재기 전에는 처음 도시 수만큼 · 고른 도시가 줄에 없으면 맨 앞으로 */
export function sizedLayout(airports: string[], sizes: ChipSizes | null, picked: string[], selected: string): ChipLayout {
  const split = (order: string[]) => {
    const row = rowOrder(airports, order);
    const widths = row.map((a) => sizes?.chips[airports.indexOf(a)] ?? 0);
    const fit = sizes ? Math.max(1, fitCount(widths, sizes.width, sizes.more, 8, airports.length - row.length)) : airports.filter((a) => !SEA_ADDED.includes(a)).length;
    return chipLayout(airports, fit, order);
  };
  const layout = split(picked);
  if (layout.row.includes(selected) || !airports.includes(selected)) return layout;
  return split(pushFront(picked, selected));
}
