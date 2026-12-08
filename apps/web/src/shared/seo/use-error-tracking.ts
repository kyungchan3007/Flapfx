"use client";

// 처리 안 된 JS 오류 · Promise 거부를 한 곳에서 듣기 (작업 0520) — 운영 주소에서만
import { useEffect } from "react";
import { fromErrorEvent, fromRejection, trackException } from "./track-exception";
import { useAnalyticsEnabled } from "./use-analytics-enabled";

const onError = (e: ErrorEvent) => {
  const message = fromErrorEvent(e);
  if (message !== null) trackException("error", message);
};
const onRejection = (e: PromiseRejectionEvent) => {
  const message = fromRejection(e);
  if (message !== null) trackException("rejection", message);
};

export function useErrorTracking(): void {
  const on = useAnalyticsEnabled();
  useEffect(() => {
    if (!on) return;
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, [on]);
}
