"use client";

// 휴대폰(640 미만)의 "더 보기" 묶음 (작업 0641) — 덜 중요한 칸은 접고(data-phone-fold) 줄을 누르면 시트로 보여 줌
//   시트 안 내용은 열렸을 때만 그림 · 접힌 원래 칸은 서버 HTML 에 남음
import { type ReactNode, createContext, useContext } from "react";
import { DetailSheet } from "@/shared/sheet/detail-sheet";
import { useChipSheet } from "@/shared/sheet/use-chip-sheet";
import { SECTION_TITLE } from "@/shared/text/heading";
import { useMoreHash } from "./use-more-hash";
import { useMoreTitle } from "./use-more-title";
import "./more.css";

export function MoreSection({ children }: { children: ReactNode }) {
  const titleId = useMoreTitle();
  return (
    <section aria-labelledby={titleId} data-testid="more-section" className="more sm:hidden">
      <h2 id={titleId} className={SECTION_TITLE}>
        더 보기
      </h2>
      <ul className="more-list">{children}</ul>
    </section>
  );
}

const CloseContext = createContext<() => Promise<void>>(async () => {});
/** 시트 안에서 그 시트를 닫고 이어서 할 때 — 닫는 움직임이 끝나면 resolve */
export const useMoreClose = () => useContext(CloseContext);

export function MoreRow({ id, title, note, hash, children }: { id: string; title: string; note: string; /** 이 주소(#hash)로 오면 휴대폰에서 시트를 엶 */ hash?: string; children: ReactNode }) {
  const sheet = useChipSheet();
  const { btnRef, mounted, open, show, choose } = sheet;
  useMoreHash(hash, show, mounted);
  return (
    <li>
      <button ref={btnRef} type="button" data-testid="more-row" data-row={id} aria-haspopup="dialog" aria-expanded={open} onClick={show} className="press-fade more-row">
        <span className="more-text">
          <b>{title}</b>
          <small>{note}</small>
        </span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </button>
      <DetailSheet sheet={sheet} id={`more-${id}`} title={title}>
        <CloseContext.Provider value={() => choose("")}>{children}</CloseContext.Provider>
      </DetailSheet>
    </li>
  );
}
