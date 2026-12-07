// 구역 스토리 공통 — testid 로 찾기 · 상자 · 가로 넘침
export const byId = (root: Element, id: string) => {
  const el = root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  if (!el) throw new Error(`${id} 가 화면에 없음`);
  return el;
};
export const rect = (el: Element) => el.getBoundingClientRect();
export const round = (n: number) => Math.round(n * 10) / 10;
export const overflowX = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;
