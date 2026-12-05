"use client";

// "동남아 물가 비교" — 여행 물가의 노선 탭을 동남아로 기억해 두고 넘어감 (작업 0436 · 탭은 주소가 아니라 브라우저에 기억됨 · 작업 0360)
import { writeTab } from "@/shared/prices/route-tabs";

export function useSeaPrices(): () => void {
  return () => {
    try {
      writeTab(window.localStorage, "sea");
    } catch {
      // 저장소가 막힌 브라우저 — 기본 탭으로 열림
    }
  };
}
