// 기대 색은 값을 적지 않고 토큰을 그 자리에서 계산한 값과 비교 (토큰 값 자체는 토큰 스토리가 확인)
export function colorIn(scope: Element, css: string): string {
  const probe = scope.appendChild(document.createElement("i"));
  probe.style.color = css;
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}
