"use client";

// 레이아웃까지 멈췄을 때의 화면 오류 (작업 0407 · 오류 정의 3번) — 레이아웃이 없으므로 html · body 를 스스로 그리고 같은 글 · 버튼만 (Next 16: global-error 는 자기 문서를 그림)
// 글은 error.tsx 와 같은 파일(shared/errors/error-copy.ts) · 전역 CSS 는 직접 불러옴(레이아웃을 대신하므로) · 색은 토큰
import { CRASH_LEAD, CRASH_RETRY, CRASH_TITLE } from "@/shared/errors/error-copy";
import { useCrashScreen } from "@/shared/errors/use-crash-screen";
import "./globals.css";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const { reload } = useCrashScreen(error);
  return (
    <html lang="ko" data-surface="light">
      <body className="bg-surface text-fg">
        <main className="px-4 pt-24 pb-16 sm:px-8">
          <div className="mx-auto max-w-page">
            <h1 className="text-[2rem] leading-tight font-extrabold sm:text-[3.5rem]">{CRASH_TITLE}</h1>
            <p className="mt-6 text-lead text-fg-2">{CRASH_LEAD}</p>
            <button type="button" onClick={reload} className="press tap-44 mt-8 rounded-pill bg-cheap px-6 py-3 text-body font-bold text-on-accent">
              {CRASH_RETRY}
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
