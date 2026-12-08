"use client";

// 화면 오류 화면의 동작 (작업 0407) — 기술 이유는 console 에 남기고 · 짧은 문구만 GA4 로(작업 0520 · 운영에서만) · "다시 불러오기"는 페이지를 새로 고침
import { useCallback, useEffect } from "react";
import { trackException } from "../seo/track-exception";
import { logCrash } from "./error-copy";

export function useCrashScreen(error: Error & { digest?: string }) {
  useEffect(() => {
    console.error(logCrash(error));
    trackException("screen", error.message);
  }, [error]);
  const reload = useCallback(() => window.location.reload(), []);
  return { reload };
}
