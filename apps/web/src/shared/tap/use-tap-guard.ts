"use client";

// 연타 방어를 화면 수명에 묶음 (작업 0589) — 진행 중 표시(aria-busy 용) · 화면을 떠날 때 남은 저장 쓰기
import { useEffect, useState, useSyncExternalStore } from "react";
import { type GuardMode, coalesce, guard } from "./tap-guard";

/** 저장을 모으는 시간(ms) — 연타 간격보다 길고 눈에 띄지 않는 값 */
export const SAVE_WAIT = 300;

/** 여러 컴포넌트가 함께 쓰는 흐름 — 모듈에서 한 번 만듦 (칩에서 누른 뒤 표에서 눌러도 마지막 것만) */
export function sharedGuard<A extends unknown[]>(run: (isLatest: () => boolean, ...args: A) => unknown, mode: GuardMode) {
  const listeners = new Set<() => void>();
  let busy = false;
  const call = guard(run, mode, (next) => {
    busy = next;
    for (const fn of listeners) fn();
  });
  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  };
  return { call, isBusy: () => busy, subscribe };
}

export function useBusy(shared: { subscribe: (fn: () => void) => () => void; isBusy: () => boolean }): boolean {
  return useSyncExternalStore(shared.subscribe, shared.isBusy, () => false);
}

/** 페이지를 떠날 때 flush · 돌려준 함수(정리)를 부를 때도 flush */
export function flushOnLeave(flush: () => void): () => void {
  window.addEventListener("pagehide", flush);
  return () => {
    window.removeEventListener("pagehide", flush);
    flush();
  };
}

/** 컴포넌트 하나의 저장 모으기 — write 는 늘 같은 함수(모듈에 둔 것)를 넘김 */
export function useCoalesced<T>(write: (value: T) => void, ms: number = SAVE_WAIT) {
  const [saver] = useState(() => coalesce(write, ms));
  useEffect(() => flushOnLeave(saver.flush), [saver]);
  return saver;
}
