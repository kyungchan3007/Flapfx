// 숫자 굴림 띠에서 지금 칸에 보이는 숫자 읽기 (작업 0555)
//   띠는 칸마다 요소 하나 — 줄 요소가 없어 칸 가운데가 띠의 몇 번째 줄에 걸렸는지 위치로 셈 (줄 높이 = 칸 높이 · 줄은 0~9 반복)
/** 칸(roll-cell)에 보이는 숫자 · 띠 밖이면 "?" */
export function stripDigit(cell: HTMLElement): string {
  const strip = cell.querySelector<HTMLElement>('[data-testid="roll-strip"]');
  if (!strip) return "?";
  const box = cell.getBoundingClientRect();
  const r = strip.getBoundingClientRect();
  if (box.height <= 0) return "?";
  const row = Math.floor((box.top + box.height / 2 - r.top) / box.height);
  const rows = Math.round(r.height / box.height);
  return row >= 0 && row < rows ? String(row % 10) : "?";
}

/** 띠는 칸마다 요소 하나 — 안에 줄 요소 · 글자가 없음 */
export function stripsAreOneNode(root: Element): { strips: number; withChildren: number } {
  const strips = [...root.querySelectorAll<HTMLElement>('[data-testid="roll-strip"]')];
  return { strips: strips.length, withChildren: strips.filter((s) => s.children.length > 0 || (s.textContent ?? "") !== "").length };
}
