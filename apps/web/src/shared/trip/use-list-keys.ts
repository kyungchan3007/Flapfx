"use client";

// 검색 목록 키보드 이동 (작업 0456 · WAI-ARIA 콤보박스) — 화살표 위아래(끝에서 순환) · Enter 로 활성 줄(없으면 첫 줄) 고르기
// 활성 줄 번호(-1 = 없음)는 부른 쪽 상태 · 안에서 React 훅을 쓰지 않음 · 그 밖의 키(Escape 등)는 부른 쪽이 처리
import type { KeyboardEvent } from "react";

export function useListKeys({ count, active, setActive, onEnter }: { count: number; active: number; setActive: (index: number) => void; onEnter: (index: number) => void }) {
  return (e: KeyboardEvent<HTMLInputElement>) => {
    if (count === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive(e.key === "ArrowDown" ? (active + 1) % count : (active - 1 + count) % count);
    } else if (e.key === "Enter") {
      e.preventDefault();
      onEnter(active >= 0 && active < count ? active : 0);
    }
  };
}
