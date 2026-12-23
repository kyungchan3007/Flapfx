// 탭 그림 (작업 0641 · 12-24 시안) — 장식이라 낭독에서 뺌
import type { ReactNode } from "react";
import type { TabId } from "./tabs";

const PATHS: Record<TabId, ReactNode> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  rate: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.5 8.5 9.5 16l2.5-6 2.5 6 2-7.5" />
      <path d="M7 12h10" />
    </>
  ),
  trip: (
    <>
      <path d="M10.5 13.5 4 11l1.5-1.5 7 .5 4-4a2 2 0 0 1 3 3l-4 4 .5 7L14.5 21 12 14.5" />
      <path d="m8 17-2.5 2.5" />
    </>
  ),
  prices: (
    <>
      <path d="M4 7h16l-1.5 12.5a1 1 0 0 1-1 .9H6.5a1 1 0 0 1-1-.9z" />
      <path d="M9 10V6a3 3 0 0 1 6 0v4" />
    </>
  ),
  calc: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8.5 7h7M8.5 11h1M12 11h1M15.5 11h0M8.5 14.5h1M12 14.5h1M8.5 18h1M12 18h1M15.5 14.5V18" />
    </>
  ),
};

export function TabIcon({ id }: { id: TabId }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {PATHS[id]}
    </svg>
  );
}
