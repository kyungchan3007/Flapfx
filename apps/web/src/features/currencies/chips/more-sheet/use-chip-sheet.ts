"use client";

// 휴대폰 "더보기" 바텀 시트 상태 (작업 0494) — 열기 · 닫기(✕ · 바깥 · Esc) · 모션 · 초점 가두기 · 스크롤 잠금은 공통 사이드바 훅(@hav/ui use-side-panel)이 함
//   이 훅이 더하는 것: 더보기 버튼 ref · 닫힌 뒤 초점을 더보기로 · 카드를 고르면 먼저 닫고 이동(지금 상자와 같은 차례 · 스크롤 잠금이 남지 않음)
import { useSidePanel } from "@hav/ui/hooks/side-panel/use-side-panel";
import { type MouseEvent, useEffect, useRef } from "react";

export function useChipSheet(pick: (code: string) => Promise<void>) {
  const btn = useRef<HTMLButtonElement | null>(null);
  const side = useSidePanel();
  const { mounted, hide } = side;
  const wasMounted = useRef(false);
  useEffect(() => {
    if (mounted) {
      wasMounted.current = true;
      return;
    }
    if (!wasMounted.current) return;
    wasMounted.current = false;
    btn.current?.focus({ preventScroll: true }); // 닫힌 뒤 초점은 더보기로
  }, [mounted]);
  const close = () => void hide();
  const choose = async (code: string) => {
    await hide();
    await pick(code);
  };
  /** 카드 누름 — 일반 왼쪽 클릭만 가로챔(새 탭 · 키 조합은 링크 그대로) */
  const onItem = (code: string, e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    void choose(code);
  };
  return { onItem, btnRef: btn, mounted, show: side.show, close, choose, panelRef: side.panelRef, backdropRef: side.backdropRef, onKeyDown: side.onKeyDown, open: side.open };
}
