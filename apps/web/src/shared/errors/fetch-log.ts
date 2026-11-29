// 자료를 받지 못한 기술 이유는 화면에 쓰지 않고 빌드 로그(console)에만 (작업 0407 · 오류 정의 4번) — "연결 실패" · "HTTP 500" · "응답 모양이 다름: …" 같은 글
import type { Fetched } from "@hav/shared/api";

/** 못 받았으면 어느 화면의 어떤 자료인지와 이유를 한 줄로 남김 · 받았으면 아무것도 안 함 */
export function logFetchFailure(screen: string, what: string, f: Fetched<unknown>): void {
  if (!f.ok) console.warn(`[자료 못 받음] ${screen} · ${what}: ${f.reason}`);
}
