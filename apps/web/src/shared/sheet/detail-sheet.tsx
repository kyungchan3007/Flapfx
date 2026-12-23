"use client";

// 휴대폰 "자세히 보기" 시트 (작업 0628 · 0629 에 공통 자리로 옮김) — 그리기만 · 여행 타이밍 12달 · 요일별 · 최고 최저 · 통화 지표 · 둘러보기가 함께 씀 · 열기 · 닫기 · 초점 · 잠금은 공통 use-chip-sheet
//   열렸을 때만 그림(도시 시트와 같음) · 접은 값은 구역 안 원래 요소에 CSS 로 숨겨 서버 HTML 에 남아 있음
import { SidePanel } from "@hav/ui/layout/side-panel";
import type { ReactNode, RefObject } from "react";
import type { useChipSheet } from "./use-chip-sheet";
import { SHEET_TITLE } from "@/shared/text/heading";

type Sheet = ReturnType<typeof useChipSheet>;

/** 시트를 여는 단추가 받는 것 — open 이 없으면 aria-expanded 를 달지 않음(둘러보기 버튼용 · 열린 동안 뒤 화면은 모달이 가림) */
type Opener = { btnRef: RefObject<HTMLButtonElement | null>; open?: boolean; show: () => void };

/** 시트를 여는 알약 단추 — 열린 동안 aria-expanded · 닫히면 초점이 돌아옴(use-chip-sheet) */
export function SheetButton({ sheet: { btnRef, open, show }, testId, className = "", children }: { sheet: Opener; testId: string; className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      ref={btnRef}
      data-testid={testId}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={show}
      className={`press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border-[1.5px] border-figure bg-card px-[1.125rem] py-[0.5625rem] text-[0.9375rem] font-bold whitespace-nowrap text-figure hover:border-cheap hover:bg-surface-2 ${className}`}
    >
      {children}
    </button>
  );
}

type HeadProps = { titleId: string; title: string; closeTestId: string; onClose: () => void; titleTestId?: string; titleClass?: string };

/** 시트 머리 한 줄(작업 0631) — 제목 + 닫기 버튼 · 바깥 머리(data-side-head)와 여백은 쓰는 곳이 정함 · 네 시트가 함께 씀 */
export function SheetHead({ titleId, title, closeTestId, onClose, titleTestId, titleClass = `${SHEET_TITLE} max-[319px]:text-base` }: HeadProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 id={titleId} data-testid={titleTestId} className={titleClass}>
        {title}
      </h2>
      <button type="button" data-side-close data-testid={closeTestId} aria-label="닫기" onClick={onClose} className="press tap-44 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-line text-fg hover:bg-surface-2">
        <span aria-hidden>✕</span>
      </button>
    </div>
  );
}

export function DetailSheet({ sheet: { mounted, panelRef, backdropRef, onKeyDown, close }, id, title, children }: { sheet: Sheet; id: string; title: string; children: ReactNode }) {
  if (!mounted) return null;
  return (
    <SidePanel panelRef={panelRef} backdropRef={backdropRef} onClose={close} onKeyDown={onKeyDown} labelledBy={`${id}-title`} testId={id} backdropTestId={`${id}-backdrop`} layout="sheet" fit sheetHeight={80}>
      <div data-side-head className="shrink-0 px-5 pt-5">
        <SheetHead titleId={`${id}-title`} title={title} closeTestId={`${id}-close`} onClose={close} />
      </div>
      {/* 글 · 그림만 있는 시트도 키보드로 내려 볼 수 있게 초점을 받음 — 고리는 잘리지 않게 안쪽 (작업 0643) */}
      <div data-scroll-ok tabIndex={0} role="group" aria-labelledby={`${id}-title`} className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] focus-visible:outline-offset-[-4px]">
        {children}
      </div>
    </SidePanel>
  );
}
