// 최고 · 최저 · 환율 한 묶음 — 점 · 큰 글 · 작은 글 (작업 0628) · 넓은 화면 flights-strip 세 칸과 휴대폰 "최고 · 최저 보기" 시트가 함께 씀 · 그리기만
import type { ReactNode } from "react";

export function StripStat({ dot, title, sub }: { /** 점 색 class */ dot: string; title: ReactNode; sub: ReactNode }) {
  return (
    <>
      <p className="flex items-center gap-2 text-[1.125rem] font-bold text-fg">
        <span aria-hidden className={`size-2.5 rounded-full ${dot}`} />
        {title}
      </p>
      <p className="mt-1 text-note">{sub}</p>
    </>
  );
}

/** 점 색 — 최고 · 최저 · 환율 */
export const STRIP_DOT = { max: "bg-pin-expensive", min: "bg-sun ring-1 ring-fg", fx: "bg-pin-line" } as const;
