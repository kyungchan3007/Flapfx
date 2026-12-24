"use client";

// 모든 화면 오른쪽 아래의 "맨 위로" 버튼 (작업 0495) — 레이아웃에 한 번 · 숨김일 때도 자리는 그대로(투명 · 초점 순서에서 빠짐)
import type { CSSProperties } from "react";
import "./back-to-top.css";
import { useBackToTop } from "./use-back-to-top";

export function BackToTop() {
  const { visible, bottom, onClick } = useBackToTop();
  return (
    <button
      type="button"
      className="press btt"
      data-testid="back-to-top"
      data-visible={visible ? "true" : "false"}
      aria-label="맨 위로"
      aria-hidden={visible ? undefined : true}
      inert={!visible}
      tabIndex={visible ? 0 : -1}
      style={{ "--btt-bottom": bottom } as CSSProperties}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
