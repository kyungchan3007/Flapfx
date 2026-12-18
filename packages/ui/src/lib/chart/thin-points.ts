// 그리기 전 점 줄이기 — 화면 폭보다 점이 많은 선의 방어선 (작업 0617) · 순수 함수 · 그리는 선에만 씀(숫자 계산에 쓰지 않음)

/** 가로 칸 폭(px) — 칸마다 점을 4개까지 남겨 점 수가 선 폭을 넘지 않음 */
const BUCKET = 4;

type Point = { x: number; y: number };

/** 칸 하나에서 남길 점 — 처음 · 가장 높은 · 가장 낮은 · 마지막 (원래 순서 · 같은 점은 한 번 · 같은 값이면 먼저 나온 점) */
function keep<T extends Point>(cell: T[]): T[] {
  let top = 0;
  let bottom = 0;
  cell.forEach((p, i) => {
    if (p.y < cell[top].y) top = i;
    if (p.y > cell[bottom].y) bottom = i;
  });
  const picked = new Set([0, top, bottom, cell.length - 1]);
  return cell.filter((_, i) => picked.has(i));
}

/** 이어진 선 하나(화면 px · x 오름차순) — 점 수가 가로 폭 이하면 받은 배열 그대로 · 새 점은 만들지 않음 */
export function thinRun<T extends Point>(run: T[]): T[] {
  if (run.length === 0 || run.length <= run[run.length - 1].x - run[0].x) return run;
  const cells = new Map<number, T[]>();
  for (const p of run) {
    const at = Math.floor((p.x - run[0].x) / BUCKET);
    const cell = cells.get(at);
    if (cell) cell.push(p);
    else cells.set(at, [p]);
  }
  return [...cells.values()].flatMap(keep);
}
