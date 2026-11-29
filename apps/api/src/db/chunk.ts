// D1 은 쿼리 하나에 바인딩 값 100개까지 — 여러 줄 넣기를 칸 수에 맞춰 나눔
const MAX_BINDINGS = 100;

/** 한 줄에 columns 칸인 행들을 바인딩 100개 안쪽 묶음으로 (예: 8칸 → 12줄씩) */
export function chunks<T>(rows: readonly T[], columns: number): T[][] {
  const size = Math.max(1, Math.floor(MAX_BINDINGS / columns));
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}
