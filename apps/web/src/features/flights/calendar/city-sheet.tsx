// 휴대폰 도시 "더보기" 바텀 시트 (작업 0511 · #666 7번) — 그리기만 · 통화 상세 시트와 같은 틀(SidePanel) · 열기 · 닫기 · 초점 · 잠금은 공통 use-chip-sheet
//   머리(제목 · 닫기) · 도시 묶음(children · 누르면 닫히고 그 도시)
import { SidePanel } from "@hav/ui/layout/side-panel";
import type { KeyboardEvent, ReactNode, Ref } from "react";
import { SHEET_TITLE } from "@/shared/text/heading";

type Props = {
  panelRef: Ref<HTMLDivElement>;
  backdropRef: Ref<HTMLDivElement>;
  onKeyDown: (e: KeyboardEvent) => void;
  onClose: () => void;
  children: ReactNode;
};

export function CitySheet({ panelRef, backdropRef, onKeyDown, onClose, children }: Props) {
  return (
    <SidePanel panelRef={panelRef} backdropRef={backdropRef} onClose={onClose} onKeyDown={onKeyDown} labelledBy="city-sheet-title" testId="city-sheet" backdropTestId="city-sheet-backdrop" layout="sheet" sheetHeight={72}>
      <div data-side-head className="flex shrink-0 items-center justify-between gap-3 px-5 pt-5">
        <h2 id="city-sheet-title" className={SHEET_TITLE}>
          도시 더 보기
        </h2>
        <button type="button" data-side-close data-testid="city-sheet-close" aria-label="닫기" onClick={onClose} className="press tap-44 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-line text-fg hover:bg-surface-2">
          <span aria-hidden>✕</span>
        </button>
      </div>
      <div data-scroll-ok data-testid="airfare-pane" className="af-chips af-sheet min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
        {children}
      </div>
    </SidePanel>
  );
}
