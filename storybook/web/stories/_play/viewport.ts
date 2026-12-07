// 스토리 폭 고정 — 옵션 이름은 preview.tsx 의 w<폭>
export const at = (width: 270 | 320 | 375 | 390 | 768 | 1280) => ({ viewport: { value: `w${width}`, isRotated: false } });

/** preview 에 없는 경계 폭(예: 389 · 640 · 1024)은 그 스토리에만 옵션을 더함 */
export const custom = (width: number, height = 900) => ({
  globals: { viewport: { value: `w${width}x${height}`, isRotated: false } },
  parameters: { viewport: { options: { [`w${width}x${height}`]: { name: `${width}×${height}`, styles: { width: `${width}px`, height: `${height}px` } } } } },
});

/** e2e "휴대폰" 프로젝트(Pixel 7)의 폭 — 폭을 따로 정하지 않았던 휴대폰 확인은 이 폭으로 옮김 */
export const pixel = custom(412);
