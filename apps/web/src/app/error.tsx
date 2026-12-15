"use client";

// 화면 오류 — 브라우저에서 화면 코드가 멈췄을 때 (작업 0407 · 오류 정의 3번) · 메뉴 띠 · 안내판 · 제목 · 설명 · 다시 불러오기 · 메뉴 링크 · 바닥 띠
// 글은 사용자 원문 그대로(shared/errors/error-copy.ts) · 기술 이유는 console 에만 · 숫자 · 자료는 보여 주지 않음
import Link from "next/link";
import { SiteNav } from "@/shared/nav/site-nav";
import { Title } from "@hav/ui/text/heading";
import { ErrorBoard } from "@hav/ui/feedback/error-board";
import { PageFooter } from "@hav/ui/layout/page-footer";
import { ErrorLinks } from "@/shared/errors/error-links";
import { CRASH_BOARD, CRASH_LEAD, CRASH_RETRY, CRASH_TITLE } from "@/shared/errors/error-copy";
import { useCrashScreen } from "@/shared/errors/use-crash-screen";
import { UpdatesLink } from "@/shared/footer/updates-link";

export default function Error({ error }: { error: Error & { digest?: string } }) {
  const { reload } = useCrashScreen(error);
  return (
    <>
      <SiteNav page="home" />
      <main id="main" tabIndex={-1} className="bg-surface px-4 pt-24 pb-16 text-fg sm:px-8">
        <div className="mx-auto max-w-page">
          <ErrorBoard chars={CRASH_BOARD} />
          <Title as="h1" size="page" className="mt-6">
            {CRASH_TITLE}
          </Title>
          <p className="mt-6 text-lead text-fg-2">{CRASH_LEAD}</p>
          <button type="button" onClick={reload} className="tap-44 mt-8 rounded-pill bg-cheap px-6 py-3 text-body font-bold text-on-accent">
            {CRASH_RETRY}
          </button>
          <ErrorLinks />
        </div>
      </main>
      <PageFooter width="max-w-page">
        숫자의 출처는 화면 아래에 · <Link href="/about" className="whitespace-nowrap">출처 전체 · 판단 기준</Link>
        <UpdatesLink />
      </PageFooter>
    </>
  );
}
