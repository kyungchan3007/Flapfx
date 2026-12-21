// 휴대폰 도시 "더보기" 바텀 시트 (작업 0511 · #666 7번) — 그리기만 · 통화 상세 시트와 같은 틀(SidePanel) · 열기 · 닫기 · 초점 · 잠금은 공통 use-chip-sheet
//   머리(제목 · 닫기) · 도시 묶음(children · 누르면 닫히고 그 도시)
import { SidePanel } from "@hav/ui/layout/side-panel";
import type { KeyboardEvent, ReactNode, Ref } from "react";
import { SheetHead } from "@/shared/sheet/detail-sheet";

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
      <div data-side-head className="shrink-0 px-5 pt-5">
        <SheetHead titleId="city-sheet-title" title="도시 더 보기" closeTestId="city-sheet-close" onClose={onClose} />
      </div>
      <div data-scroll-ok data-testid="airfare-pane" className="af-chips af-sheet min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
        {children}
      </div>
    </SidePanel>
  );
}
