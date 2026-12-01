// 인증키를 글에서 지움 — 오류 글 · 실행 기록 · 로그 어디에도 키를 남기지 않음 (AGENTS 규칙 6)
//   주소의 authkey= · serviceKey= · apiKey= · api_key= 뿐 아니라 키 값 자체(원문 · 인코딩)도 지움
import { redact } from "../log";

export function scrubKey(text: string, key: string): string {
  let t = redact(text).replace(/api_key=[^&\s"']*/gi, "api_key=***");
  for (const k of [key, encodeURIComponent(key), encodeURI(key)]) if (k) t = t.split(k).join("***");
  return t;
}

/** 오류 → "이름: 글" (키는 지움) */
export const errorText = (e: unknown, key: string): string => scrubKey(e instanceof Error ? `${e.name}: ${e.message}` : String(e), key);
