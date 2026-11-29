// 오류 화면 글 · 링크 (작업 0407) — 없는 주소(not-found) · 화면 오류(error · global-error)가 같이 씀
// 글은 사용자 원문 그대로(구어체 금지) — 한 글자도 바꾸지 않음
export const ERROR_LINKS = [
  { href: "/flights", label: "여행 타이밍" },
  { href: "/", label: "오늘 환율" },
  { href: "/currencies", label: "통화" },
  { href: "/prices", label: "여행 물가" },
  { href: "/calc", label: "직구 계산" },
] as const;

export const CRASH_BOARD = ["오", "류"] as const;
export const CRASH_TITLE = "네트워크가 정상적이지 않습니다";
export const CRASH_LEAD = "다시 불러오거나 아래 메뉴에서 다른 화면을 이용해 주십시오.";
export const CRASH_RETRY = "다시 불러오기";
export const NOT_FOUND_BOARD = ["4", "0", "4"] as const;

// 화면 오류의 기술 이유는 화면에 쓰지 않고 브라우저 console 에만
export function logCrash(error: Error & { digest?: string }): string {
  return `[화면 오류] ${error.message}${error.digest ? ` (digest ${error.digest})` : ""}`;
}
