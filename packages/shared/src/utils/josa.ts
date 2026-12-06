// 한국어 조사 — 마지막 글자의 받침으로 고름 · 한글이 아니면 받침 없는 쪽
const hasBatchim = (word: string): boolean => {
  const c = word.charCodeAt(word.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
};

/** 은 · 는 */
export const eunNeun = (word: string): "은" | "는" => (hasBatchim(word) ? "은" : "는");
/** 을 · 를 */
export const eulReul = (word: string): "을" | "를" => (hasBatchim(word) ? "을" : "를");
/** 과 · 와 */
export const gwaWa = (word: string): "과" | "와" => (hasBatchim(word) ? "과" : "와");
