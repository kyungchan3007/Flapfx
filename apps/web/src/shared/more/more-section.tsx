"use client";

// 휴대폰(640 미만)의 "더 보기" 묶음 (작업 0641) — 덜 중요한 칸은 접고(data-phone-fold) 줄을 누르면 시트로 보여 줌
//   시트 안 내용은 열렸을 때만 그림 · 접힌 원래 칸은 서버 HTML 에 남음
import type { ReactNode } from "react";
import { DetailSheet } from "@/shared/sheet/detail-sheet";
import { useChipSheet } from "@/shared/sheet/use-chip-sheet";
import { SECTION_TITLE } from "@/shared/text/heading";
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

export function MoreRow({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  const sheet = useChipSheet();
  const { btnRef, open, show } = sheet;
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
        {children}
      </DetailSheet>
    </li>
  );
}
