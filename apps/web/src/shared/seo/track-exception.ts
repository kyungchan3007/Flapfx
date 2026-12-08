// 브라우저 오류 → GA4 exception 이벤트 (작업 0520) — 운영 주소(analyticsEnabled)에서만 · gtag 가 없으면 아무것도 안 함
//   개인정보 없음: 문구 안 주소의 ? · # 뒤 · 이메일 · 세 자리 이상 숫자를 지우거나 가리고 100자까지 · 화면 경로는 GA4 가 이미 받음
//   한 번 연 페이지에서 같은 오류(경로 · 종류 · 문구)는 한 번 · 모두 합쳐 5건까지
import { analyticsEnabled } from "./analytics";

export type ExceptionKind = "error" | "rejection" | "screen";

const MAX_LENGTH = 100;
const MAX_PER_PAGE = 5;
const sent = new Set<string>();

type Gtag = (...args: unknown[]) => void;

export function cleanMessage(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/(\S*[/.]\S*?)[?#][^\s'"()]*/g, "$1") // 주소의 ? · # 뒤
    .replace(/[?#][^\s'"()=]*=[^\s'"()]*/g, "") // 주소 없이 남은 쿼리 글
    .replace(/[^\s'"()<>:/]+@[^\s'"()<>:/]+\.[a-z]{2,}/gi, "(email)")
    .replace(/\d{3,}/g, "#")
    .trim()
    .slice(0, MAX_LENGTH);
}

export const exceptionKey = (path: string, kind: ExceptionKind, message: string): string => `${path}\n${kind}\n${message}`;

export function trackException(kind: ExceptionKind, raw: string): void {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag !== "function" || !analyticsEnabled(window.location.hostname)) return;
  const description = cleanMessage(raw) || "unknown error";
  const key = exceptionKey(window.location.pathname, kind, description);
  if (sent.has(key) || sent.size >= MAX_PER_PAGE) return;
  sent.add(key);
  gtag("event", "exception", { description, error_kind: kind, fatal: kind === "screen" });
}

const originOf = (url: string): string | null => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

/** 다른 출처(확장 · 외부 태그)의 주소 · 읽지 못하는 주소 포함 */
const isForeign = (url: string): boolean => originOf(url) !== window.location.origin;

const SCRIPT_ADDRESS = /(?:https?|[a-z-]*extension):\/\/[^\s()]+/i;

/** window error → 보낼 문구 · 다른 출처 스크립트(확장 · 외부 태그) · "Script error." 는 null */
export function fromErrorEvent(e: { message: string; filename?: string }): string | null {
  if (e.filename && isForeign(e.filename)) return null;
  return /^script error\.?$/i.test(e.message) ? null : e.message;
}

/** Error 의 stack 이 확장 · 다른 출처에서 시작했는지 · 주소가 없으면 아님 — 문구 속 주소는 판정에서 뺌 */
function fromOutside({ stack = "", message }: Error): boolean {
  if (stack.includes("extension://")) return true;
  const address = SCRIPT_ADDRESS.exec(stack.replace(message, ""))?.[0];
  return address !== undefined && isForeign(address);
}

/** unhandledrejection → 보낼 문구 · 확장 프로그램 · 다른 출처에서 난 것은 null */
export function fromRejection(e: { reason: unknown }): string | null {
  const { reason } = e;
  if (reason instanceof Error) return fromOutside(reason) ? null : reason.message;
  return typeof reason === "string" ? reason : "non-error rejection";
}
