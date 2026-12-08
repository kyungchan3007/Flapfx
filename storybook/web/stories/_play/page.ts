// 구역 스토리 공통 — testid 로 찾기 · 상자 · 가로 넘침
export const byId = (root: Element, id: string) => {
  const el = root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  if (!el) throw new Error(`${id} 가 화면에 없음`);
  return el;
};
export const rect = (el: Element) => el.getBoundingClientRect();
export const round = (n: number) => Math.round(n * 10) / 10;
export const overflowX = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;
/** 글이 실제로 몇 줄에 걸쳐 그려졌는지 — 크기가 다른 조각이 같은 줄이면 한 줄 (작업 0511) */
export const lines = (el: Element) => {
  const boxes: DOMRect[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim() || !node.parentElement?.checkVisibility()) continue;
    if (rect(node.parentElement).width <= 1) continue; // 낭독 전용 글
    const range = document.createRange();
    range.selectNodeContents(node);
    boxes.push(...[...range.getClientRects()].filter((r) => r.width > 0));
  }
  const rows: number[] = [];
  for (const b of boxes.sort((a, z) => a.top - z.top)) {
    const middle = b.top + b.height / 2;
    if (!rows.some((bottom) => middle < bottom)) rows.push(b.bottom);
  }
  return rows.length;
};
/** 상자 밖으로 나간 글 · 그림의 이름 (작업 0511) */
export const spill = (box: Element) => {
  const b = rect(box);
  return [...box.querySelectorAll<HTMLElement>("*")]
    .filter((e) => e.checkVisibility() && rect(e).width > 1)
    .filter((e) => rect(e).left < b.left - 1 || rect(e).right > b.right + 1 || (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === "ellipsis"))
    .map((e) => `${e.tagName.toLowerCase()}.${e.getAttribute("class") ?? ""} ${(e.textContent ?? "").trim().slice(0, 20)}`);
};
