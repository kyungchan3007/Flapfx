// 휴대폰 "더보기" 바텀 시트 — 칩 줄에 보이지 않는 고른 통화를 카드 2열로 (작업 0494) · 그리기만 · 열기 · 닫기 · 초점 · 잠금은 use-chip-sheet
//   머리(제목 · 닫기) · 설명 · 카드(국기 · 코드 · 이름 · 누르면 그 통화로) · 맨 아래 "통화 전체 목록 보기 ›" → /currencies
import { CurrencyFlag } from "@/shared/rate/currency-flag";
import { currencyName } from "@hav/shared/currency";
import { SidePanel } from "@hav/ui/layout/side-panel";
import type { KeyboardEvent, MouseEvent, Ref } from "react";
import Link from "next/link";
import { SHEET_TITLE } from "@/shared/text/heading";

type Props = {
  codes: string[];
  panelRef: Ref<HTMLDivElement>;
  backdropRef: Ref<HTMLDivElement>;
  onKeyDown: (e: KeyboardEvent) => void;
  onClose: () => void;
  onChoose: (code: string, e: MouseEvent) => void;
};

export function ChipMoreSheet({ codes, panelRef, backdropRef, onKeyDown, onClose, onChoose }: Props) {
  return (
    <SidePanel panelRef={panelRef} backdropRef={backdropRef} onClose={onClose} onKeyDown={onKeyDown} labelledBy="chip-sheet-title" testId="chip-sheet" backdropTestId="chip-sheet-backdrop" layout="sheet" sheetHeight={72}>
      <div data-side-head className="shrink-0 px-5 pt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="chip-sheet-title" data-testid="chip-sheet-title" className={SHEET_TITLE}>
            통화 더 보기
          </h2>
          <button type="button" data-side-close data-testid="chip-sheet-close" aria-label="닫기" onClick={onClose} className="press tap-44 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-line text-fg hover:bg-surface-2">
            <span aria-hidden>✕</span>
          </button>
        </div>
        <p data-testid="chip-sheet-note" className="mt-1 text-note">
          최근 고른 통화 · 누르면 그 통화로 이동합니다
        </p>
      </div>
      <ul data-scroll-ok className="grid min-h-0 grid-cols-2 gap-2.5 overflow-y-auto overscroll-contain px-5 py-4">
        {codes.map((code) => (
          <li key={code} className="min-w-0">
            <Link
              href={`/currencies/${code}`}
              data-testid="chip-sheet-item"
              data-code={code}
              scroll={false}
              onClick={(e) => onChoose(code, e)}
              className="press-fade tap-44 flex h-full items-center gap-2.5 rounded-[0.875rem] border-2 border-line bg-card px-3 py-2.5 text-fg hover:bg-surface-2"
            >
              <CurrencyFlag currency={code} className="h-4 w-6 shrink-0" />
              <span className="min-w-0">
                <b className="block text-small font-bold">{code}</b>{" "}
                <span className="block text-[0.75rem] leading-4 text-fg-2">{currencyName(code)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="shrink-0 border-t border-line px-5 py-3">
        <Link data-testid="chip-sheet-all" href="/currencies" onClick={onClose} className="press-fade tap-44 inline-flex items-center border-b-2 border-cheap pb-0.5 font-bold text-cheap hover:text-fg">
          통화 전체 목록 보기 ›
        </Link>
      </div>
    </SidePanel>
  );
}
