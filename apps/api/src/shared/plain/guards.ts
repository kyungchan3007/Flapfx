// 모양 검사 · 비교 — 저장된 JSON · 외부 응답을 읽을 때 (의존 없음 · Worker 와 node 스크립트가 같이 씀)

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** YYYY-MM-DD 모양이고 날짜로 읽힘 */
export const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

/** 0 이상 정수 */
export const isCount = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;

/** 글자 순 비교 (localeCompare 와 달리 환경과 상관없이 같은 결과) */
export const compareText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
