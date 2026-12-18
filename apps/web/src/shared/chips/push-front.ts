// 고른 칩을 맨 앞에 — 통화 칩 · 항공료 도시 칩이 같이 씀 (작업 0615) · 순수 함수

/** code 를 맨 앞에 · 이미 있으면 그 자리에서 빼 앞으로 · 받은 목록은 바꾸지 않음 */
export function pushFront(list: string[], code: string): string[] {
  return [code, ...list.filter((c) => c !== code)];
}
