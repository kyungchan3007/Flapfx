"use client";

// 유입 화면의 "유입 | 오류" 탭 (작업 0520) — 고른 탭은 주소 해시(#errors)에 남김 · 화살표 좌우 · Home · End 로 옮김
//   판 링크(#errors-days 등)로 들어와도 오류 탭이 열림
import { type KeyboardEvent, useCallback, useSyncExternalStore } from "react";

export type TrafficTab = "traffic" | "errors";
export const TRAFFIC_TABS: { id: TrafficTab; label: string }[] = [
  { id: "traffic", label: "유입" },
  { id: "errors", label: "오류" },
];

export const tabOfHash = (hash: string): TrafficTab => (hash.startsWith("#errors") ? "errors" : "traffic");

/** 눌린 키로 옮겨 갈 탭 · 탭 이동 키가 아니면 null */
export function tabAfterKey(tab: TrafficTab, key: string): TrafficTab | null {
  const ids = TRAFFIC_TABS.map((t) => t.id);
  const at = ids.indexOf(tab);
  if (key === "ArrowRight") return ids[(at + 1) % ids.length]!;
  if (key === "ArrowLeft") return ids[(at + ids.length - 1) % ids.length]!;
  if (key === "Home") return ids[0]!;
  if (key === "End") return ids.at(-1)!;
  return null;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const read = () => tabOfHash(window.location.hash);
const serverRead = (): TrafficTab => "traffic";

export function useTrafficTab() {
  const tab = useSyncExternalStore(subscribe, read, serverRead);
  const select = useCallback((next: TrafficTab) => {
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, "", `${pathname}${search}${next === "errors" ? "#errors" : ""}`);
    window.dispatchEvent(new HashChangeEvent("hashchange")); // replaceState 는 알리지 않음
  }, []);
  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      const next = tabAfterKey(tab, e.key);
      if (!next) return;
      e.preventDefault();
      select(next);
      e.currentTarget.querySelector<HTMLElement>(`#traffic-tab-${next}`)?.focus();
    },
    [tab, select],
  );
  return { tab, select, onKeyDown };
}
