// 12월 동남아 hero 두 장(작업 0436) 보이는 기간 — 배포 즉시 ~ SEA_END(한국 시각 12-31 23:59) · 끝 시각은 이 파일 한 곳
//   정적 빌드라 브라우저 지금 시각으로 고름 · 첫 그림 깜빡임이 없게 layout 의 인라인 스크립트가 html data-hero 를 첫 그림 전에 정함 · 스크립트가 없었으면 캐러셀 상태가 같은 값으로 맞춤
export const SEA_END = "2026-12-31T23:59:00+09:00";
export const HERO_ATTR = "data-hero";

/** 지금(Date 또는 밀리초)이 기간 안인가 — 끝 시각 정각부터는 기본 hero 한 장 */
export const isSeaPeriod = (now: Date | number): boolean => Number(now) < Date.parse(SEA_END);

/** html 의 data-hero 값 */
export const heroOf = (now: Date | number): "sea" | "default" => (isSeaPeriod(now) ? "sea" : "default");

/** html 에 data-hero 를 정하는 인라인 스크립트 글 — isSeaPeriod 와 같은 판정 */
export const heroScript = (): string => `document.documentElement.setAttribute("${HERO_ATTR}",Date.now()<${Date.parse(SEA_END)}?"sea":"default")`;
