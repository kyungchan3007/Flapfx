// 기대 색은 값을 적지 않고 토큰을 그 자리에서 계산한 값과 비교 (토큰 값 자체는 토큰 스토리가 확인)
// DOM 을 바꾸므로 waitFor 안에서 부르지 않음 (바뀔 때마다 다시 불려 끝나지 않음)
export function colorIn(scope: Element, css: string): string {
  const probe = scope.appendChild(document.createElement("i"));
  probe.style.color = css;
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

const luminance = (rgb: string) => {
  const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** 두 계산 색의 대비 (WCAG) */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
