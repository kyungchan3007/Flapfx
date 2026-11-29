// 외부 글 정리 — 이슈 제목 · 본문 · 브랜치 이름처럼 남이 쓴 글 (의존 없음)

/** 제어 문자 · 줄바꿈 묶음을 공백 하나로 · 공백을 하나로 · 앞뒤 공백 제거 */
export const cleanText = (s: string): string => s.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
