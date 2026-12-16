"use client";

// 즐겨찾기 브라우저 저장소 (같은 탭 · 다른 탭 모두 바로 반영 · 작업 0089) — 계산은 favorites.ts
import { useSyncExternalStore } from "react";
import { SAVE_WAIT, flushOnLeave } from "@/shared/tap/use-tap-guard";
import { coalesce } from "@/shared/tap/tap-guard";
import { FAVORITES_KEY, parseFavorites, toggleFavorite } from "./favorites";

const listeners = new Set<() => void>();
let cache: { raw: string | null; list: string[] } = { raw: null, list: [] };

const notify = () => {
  for (const fn of listeners) fn();
};

// 누르면 바로 바뀌고(pending) 저장만 모음 (작업 0589) — 저장 못 하면 저장된 목록으로 되돌아감
let pending: string[] | null = null;
const saver = coalesce((list: string[]) => {
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
  } catch {
    // 저장이 막힘 — 아래에서 되돌림
  }
  pending = null;
  notify();
}, SAVE_WAIT);

function read(): string[] {
  if (pending) return pending;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(FAVORITES_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cache.raw) cache = { raw, list: parseFavorites(raw) };
  return cache.list;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => e.key === FAVORITES_KEY && fn();
  window.addEventListener("storage", onStorage);
  const leave = flushOnLeave(saver.flush);
  return () => {
    leave();
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: string[] = [];

/** [즐겨찾기 목록, 켜고 끄기] — 서버 그림(빌드)에서는 빈 목록 */
export function useFavorites(): [string[], (code: string) => void] {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = (code: string) => {
    pending = toggleFavorite(read(), code);
    saver.set(pending);
    notify();
  };
  return [list, toggle];
}
