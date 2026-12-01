import type { Metadata } from "next";
import { ErrorBoard } from "@hav/ui/feedback/error-board";

// 어드민은 packages/ui 클래스를 훑지 않아 제목 모양은 이 파일에 직접 적음 (운영 Title size=page 와 같은 값)
// 어드민 없는 주소 (작업 0407 · 오류 정의 6번) — 운영 사이트의 없는 주소와 같은 안내판 · 제목 · 설명 · 링크는 어드민 처음으로 하나 · 검색에 막음
export const metadata: Metadata = { title: "없는 페이지 · 어드민", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="bg-surface px-4 pt-24 pb-16 text-fg sm:px-8">
      <div className="mx-auto max-w-page">
        <ErrorBoard chars={["4", "0", "4"]} />
        <h1 className="mt-6 max-w-[42rem] font-display text-page font-extrabold tracking-display">
          찾는 페이지가
          <br />
          없습니다
        </h1>
        <p className="mt-6 text-lead text-fg-2">주소가 바뀌었거나 잘못 입력되었을 수 있습니다.</p>
        <div className="mt-8">
          <a href="/" className="border-b-2 border-cheap pb-0.5 text-body font-semibold text-cheap hover:text-fg">
            어드민 처음으로 ›
          </a>
        </div>
      </div>
    </main>
  );
}
