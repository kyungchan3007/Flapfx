// 통화 둘러보기 — 새 디자인(작업 0219): 위쪽 검색 + 국기 칩 줄 → 상세(children) (맨 아래 둘러보기 표는 /currencies 페이지만 · 작업 0365)
// 검색 · 칩은 레이아웃이라 통화를 바꿔도 남고, 상세(children)만 바뀜 (작업 0168: 동전을 뺌)
import type { Fetched } from "@hav/shared/api";
import { SiteNav } from "@/shared/nav/site-nav";
import type { FxChanges, FxLatest } from "@hav/shared/fx";
import type { SignalList } from "@hav/shared/signal";
import type { ReactNode } from "react";
import { CurrencyChips } from "../chips/currency-chips";
import { CurrencySearch } from "../search/currency-search";
import { TextLink } from "@hav/ui/text/text-link";
import { PageFooter } from "@hav/ui/layout/page-footer";
import { signalMaps } from "@/shared/signal/signal-maps";
import { browseItems } from "./list";
import { MoreProvider } from "../more/more-provider";
import { ratesDate } from "../more/more-view";
import { UpdatesLink } from "@/shared/footer/updates-link";

export function BrowseLayout({ latest, signals, changes, children }: { latest: Fetched<FxLatest>; signals: Fetched<SignalList>; changes: Fetched<FxChanges>; children: ReactNode }) {
  // 지난 1개월 변화 — 못 받으면 정렬 단추 · 숫자를 뺌 (작업 0099) · 표의 "90일 최고보다" — /signal 이 준 오늘 값 · 90일 최고 (browseItems)
  const items = browseItems(latest, signalMaps(signals), changes);
  const windowDays = signals.ok ? signals.data.rule.windowDays : 90;

  return (
    <>
      <SiteNav page="currencies" />
      <section data-surface="light" className="bg-surface pt-6 pb-24 text-fg max-sm:has-[[data-testid=more-section]]:pb-6 sm:pt-8">
        {/* 위쪽 — 통화 검색(자동완성)은 메뉴 띠 바로 아래에 붙는 칸(작업 0494 · 부모가 본문까지 감싸야 붙음) · 국기 칩 줄은 붙지 않음 (작업 0219) */}
        <CurrencySearch codes={items.map((i) => i.currency)} />
        <div className="mx-auto max-w-page px-4 sm:px-8">
          {/* 넓은 화면(lg)은 검색칸과 같은 줄 오른쪽 — 붙는 칸 높이(4.5rem) 안에서 검색칸 자리만큼 끌어올림 */}
          <nav aria-label="통화 고르기" data-testid="currency-jump" className="mt-2 min-w-0 lg:-mt-16 lg:ml-[21.5rem] lg:flex lg:h-14 lg:items-center">
            <CurrencyChips codes={items.map((i) => i.currency)} />
          </nav>
          {/* 본문 표시 — 위쪽 검색 · 칩 다음에 두어 키보드 이동 순서가 화면과 같음 (작업 0114 · 0219) */}
          {/* 상세의 "다른 나라 통화 보기"(작업 0356)가 둘러보기 표와 같은 자료(items)를 쓰도록 한 번 감쌈 */}
          <MoreProvider items={items} date={ratesDate(latest.ok ? latest.data.rates : [])}>
            <main id="main" tabIndex={-1} data-testid="currency-detail" className="mt-8 min-w-0">
              {children}
            </main>
          </MoreProvider>
        </div>
      </section>
      <PageFooter width="max-w-page">최근 {windowDays}일 중 오늘 값의 위치 · 예측 · 투자 조언 제외 · 수출입은행 ·{" "}
          <TextLink href="/about" className="whitespace-nowrap">
            출처 전체 · 판단 기준
          </TextLink>
          <UpdatesLink />
      </PageFooter>
    </>
  );
}
