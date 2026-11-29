"use client";

// 화면 오류 화면의 동작 (작업 0407) — 기술 이유는 console 에만 남기고 · "다시 불러오기"는 페이지를 새로 고침
import { useCallback, useEffect } from "react";
import { logCrash } from "./error-copy";

export function useCrashScreen(error: Error & { digest?: string }) {
  useEffect(() => {
    console.error(logCrash(error));
  }, [error]);
  const reload = useCallback(() => window.location.reload(), []);
  return { reload };
}
