// 스토리 폭 고정 — 옵션 이름은 preview.tsx 의 w<폭>
export const at = (width: 270 | 320 | 375 | 390 | 768 | 1280) => ({ viewport: { value: `w${width}`, isRotated: false } });
