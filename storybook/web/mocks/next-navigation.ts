// next/navigation 가짜 (작업 0455 · 0508) — 주소는 기본 고정 값(홈이 아닌 화면) · 스토리가 setPathname 으로 바꿀 수 있음(바꾼 스토리가 되돌림)
let pathname = "/currencies";
export const setPathname = (path: string): void => {
  pathname = path;
};
export const usePathname = (): string => pathname;

// 화면 이동은 하지 않음 · 늘 같은 객체라 effect 의존값이 바뀌지 않음
const noop = (): void => {};
const router = { push: noop, replace: noop, prefetch: noop, back: noop, forward: noop, refresh: noop };
export const useRouter = () => router;
