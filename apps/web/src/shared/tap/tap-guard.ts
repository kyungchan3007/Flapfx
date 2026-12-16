// 연타 방어 (작업 0589 · #835) — 진행 중에 들어온 입력 고르기 · 저장 모으기 · 순수 함수 (화면 연결은 use-tap-guard.ts)

/** ignore = 진행 중이면 새 입력을 버림 · latest = 매번 시작하고 앞선 흐름은 isLatest() 로 뒤 단계를 끊음 */
export type GuardMode = "ignore" | "latest";

export function guard<A extends unknown[]>(run: (isLatest: () => boolean, ...args: A) => unknown, mode: GuardMode, onBusy?: (busy: boolean) => void) {
  let turn = 0;
  let running = 0;
  return async (...args: A): Promise<void> => {
    if (mode === "ignore" && running > 0) return;
    const mine = ++turn;
    if (running++ === 0) onBusy?.(true);
    try {
      await run(() => mine === turn, ...args);
    } finally {
      if (--running === 0) onBusy?.(false);
    }
  };
}

/** 마지막 set 뒤 ms 에 한 번만 씀 · flush 는 남은 값을 바로 씀 */
export function coalesce<T>(write: (value: T) => void, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waiting: { value: T } | null = null;
  const flush = () => {
    clearTimeout(timer);
    if (!waiting) return;
    const { value } = waiting;
    waiting = null;
    write(value);
  };
  return {
    set(value: T) {
      waiting = { value };
      clearTimeout(timer);
      timer = setTimeout(flush, ms);
    },
    flush,
  };
}
