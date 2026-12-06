// 휴대폰 칩 줄 — 한 줄에 들어가는 칩 수 (작업 0494 · 테스트 chip-fit.test.ts) · 순수 함수
//   widths = 칩 폭(px) 줄에 놓일 순서대로(첫 칸 = 지금 통화) · rowWidth = 칩 줄 폭 · gap = 칩 사이 간격 · moreWidth = "더보기 +N" 버튼 폭
//   모두 들어가면 더보기 없음 · 아니면 더보기 자리(간격 + 버튼)를 빼고 앞에서부터 들어가는 만큼 · 첫 칸은 늘 보임 · 아직 못 쟀으면(0 · 음수 · NaN) 모두 보임(넘치는 칩은 CSS 가 자름)
export function chipFit(a: { widths: number[]; rowWidth: number; gap: number; moreWidth: number }): { shown: number; hidden: number } {
  const n = a.widths.length;
  if (n === 0) return { shown: 0, hidden: 0 };
  if (!(a.rowWidth > 0)) return { shown: n, hidden: 0 };
  const total = a.widths.reduce((s, w) => s + w, 0) + a.gap * (n - 1);
  if (total <= a.rowWidth) return { shown: n, hidden: 0 };
  let used = a.moreWidth;
  let shown = 0;
  for (const w of a.widths) {
    const next = used + a.gap + w;
    if (next > a.rowWidth) break;
    used = next;
    shown += 1;
  }
  shown = Math.max(1, shown);
  return { shown, hidden: n - shown };
}
