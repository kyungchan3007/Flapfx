"use client";

// 탭 바의 상태 (작업 0641) — 켜진 칸(지금 주소)과 줄임(스크롤 방향)
import { usePathname } from "next/navigation";
import { activeTab } from "./tabs";
import { useScrollSmall } from "./use-scroll-small";

export function useTabBar() {
  const pathname = usePathname();
  return { active: activeTab(pathname), small: useScrollSmall() };
}
