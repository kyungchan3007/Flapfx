import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/shared/nav/site-nav";
import { Title } from "@hav/ui/text/heading";
import { ErrorBoard } from "@hav/ui/feedback/error-board";
import { ErrorLinks } from "@/shared/errors/error-links";
import { NOT_FOUND_BOARD } from "@/shared/errors/error-copy";
import { PageFooter } from "@hav/ui/layout/page-footer";
import { UpdatesLink } from "@/shared/footer/updates-link";

// 없는 주소 — 기본 화면은 영어("This page could not be found")라 한국어로 (사용자에게 보이는 글은 모두 한국어)
export const metadata: Metadata = { title: "없는 페이지 · Flapfx", robots: { index: false } };

// 작업 0407: 제목 위 "404" 라벨을 안내판(ErrorBoard)으로 · 링크는 화면 오류와 공통(shared/errors)
// 세부 정리(작업 0249 · 14번): 제목 마침표 빼고 · 링크는 다른 페이지와 같은 밑줄 + › · 첫 메뉴 "여행 타이밍" 추가 · 공통 바닥 띠
export default function NotFound() {
  return (
    <>
      <SiteNav page="home" />
      <main id="main" tabIndex={-1} className="bg-surface px-4 pt-24 pb-16 text-fg sm:px-8">
        <div className="mx-auto max-w-page">
          <ErrorBoard chars={NOT_FOUND_BOARD} />
          <Title as="h1" size="page" className="mt-6">
            찾는 페이지가
            <br />
            없습니다
          </Title>
          <p className="mt-6 text-lead text-fg-2">주소가 바뀌었거나 잘못 입력되었을 수 있습니다.</p>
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
