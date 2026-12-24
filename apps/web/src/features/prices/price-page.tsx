// 여행 물가 페이지 — 새 디자인(작업 0220 · 시안 B): 메뉴와 이어지는 파랑 첫 면(큰 문장 + 오른쪽 하루 예산 카드가 경계에 걸침) → 한국 = 100 물가 자 → 물가 구간 3칸 표 (작업 0170 · Figma 04)
// 물가 · 환율 신호는 빌드 때 받은 값만 · 없으면 이유 (docs/domain/travel-price.md) · 숫자를 지어내지 않음
import type { Fetched } from "@hav/shared/api";
import { SiteNav } from "@/shared/nav/site-nav";
import type { PriceLevels } from "@hav/shared/prices";
import type { SignalList } from "@hav/shared/signal";
import { travelBands } from "@hav/shared/travel";
import { PageFooter } from "@hav/ui/layout/page-footer";
import { TextLink } from "@hav/ui/text/text-link";
import { DataEmpty } from "@hav/ui/feedback/data-empty";
import { PRICES_EMPTY } from "./prices-copy";
import { headerView } from "./prices-copy";
import { BudgetPlanner } from "./budget/budget-planner";
import { BudgetProvider } from "./budget/budget-provider";
import { PriceMore } from "./price-more";
import { PricesHeader } from "./prices-header";
import { PriceView } from "./price-view";
import { signalMaps } from "@/shared/signal/signal-maps";
import { allRows } from "./bands/bands";
import { SideProvider } from "./side/side-provider";
import type { SideEntry } from "./side/side-view";
import { UpdatesLink } from "@/shared/footer/updates-link";

export function PricePage({ levels, signals, side = [], currency = null }: { levels: Fetched<PriceLevels>; signals: Fetched<SignalList>; /** 목록 나라를 누르면 여는 사이드바 · 시트의 내용 (작업 0361) — 비면 링크 그대로 나라 페이지로 */ side?: SideEntry[]; /** 통화별 페이지의 통화 코드 (작업 0481) · 없으면 전체 목록 */ currency?: string | null }) {
  const data = levels.ok ? travelBands(levels.data) : null;
  const { signalOf, percentileOf, latestOf } = signalMaps(signals);
  const rows = data ? allRows(data.bands) : [];
  const head = headerView(currency, rows);

  return (
    <>
      <SiteNav page="prices" />
      <BudgetProvider rows={rows} latestOf={latestOf}>
      <SideProvider entries={side}>
      <main id="main" tabIndex={-1} className="bg-surface text-fg">
        {/* 첫 면 — 파랑 띠는 그리드 첫 줄 높이만큼만 깔리고 예산 카드는 그 경계에 걸침 (넓은 화면은 카드를 원래 자리에서 36px 아래로 내려(translate · 자리는 그대로) 카드 위 = 제목 첫 줄 · 카드가 파랑 면 높이를 늘리지 않게 아래 여백을 음수로 · 파랑 면 끝 = 제목 묶음 끝 · 아래 구간은 카드가 파랑 밖으로 나온 만큼(약 108px) 위 여백을 늘림 · 작업 0220 → 0248 · 3번) (그라데이션 · 음수 여백 대신 칸 나눔 · 휴대폰은 카드를 위로 끌어올림) */}
        <div className="grid grid-cols-[minmax(1rem,1fr)_minmax(0,var(--container-page))_minmax(1rem,1fr)] sm:grid-cols-[minmax(2rem,1fr)_minmax(0,var(--container-page))_minmax(2rem,1fr)]">
          <div data-testid="prices-band" aria-hidden className="col-span-3 col-start-1 row-start-1 bg-pin-cheap" />
          <div className="col-start-2 row-start-1 pt-10 pb-32 max-sm:[@media(scripting:enabled)]:pb-6 sm:pt-14 lg:pr-[calc(28.25rem+3.5rem)] lg:pb-10">
            <PricesHeader rows={head.rows.map((r) => ({ country: r.country, name: r.name, relative: r.relative, year: r.year }))} title={(data && head.title) || "여행 물가 자료를 받지 못했습니다"} />
          </div>
          {data && data.bands.length > 0 && (
            <div data-phone-fold className="relative z-10 col-start-2 row-start-2 -mt-24 pb-2 lg:row-start-1 lg:mt-[3.25rem] lg:-mb-20 lg:ml-auto lg:w-[28.25rem] lg:self-start lg:pb-0">
              <BudgetPlanner rows={rows} latestOf={latestOf} />
            </div>
          )}
        </div>
        <div className="px-4 pt-14 pb-10 max-sm:pt-6 max-sm:pb-6 transition-[padding] duration-300 motion-reduce:transition-none sm:px-8 sm:pt-16 lg:pt-[calc(7rem+4rem)] lg:group-data-[push=true]/prices:pr-[calc(420px+2rem)]">
        <div className="mx-auto max-w-page">
          {data && data.bands.length > 0 ? (
            // 노선 + 세 칸 목록 — 통화별 페이지는 라우트가 currency 를 넘김 · 서버 그림 그대로 이어받음 (작업 0481 · #627 — 예전 ?currency= · Suspense 대체 그림 · 브라우저 다시 그리기 없앰)
            <PriceView bands={data.bands} missing={data.missing} signalOf={signalOf} percentileOf={percentileOf} latestYear={data.years[0]} currency={currency} />
          ) : (
            <div>
              <DataEmpty kind={levels.ok ? "pending" : "missing"} {...PRICES_EMPTY[levels.ok ? "pending" : "missing"]} />
            </div>
          )}

          {data && !signals.ok && (
            <div className="mt-6 space-y-1 text-note">
              <p>오늘 환율 신호를 받지 못해 비워 두었습니다</p>
            </div>
          )}

          {data && data.bands.length > 0 && <PriceMore bands={data.bands} missing={data.missing} currency={currency} signalOf={signalOf} percentileOf={percentileOf} latestYear={data.years[0]} rows={rows} latestOf={latestOf} />}
        </div>
        </div>
      </main>
      </SideProvider>
      </BudgetProvider>
      <PageFooter width="max-w-page">자료: 세계은행 외 · <TextLink href="/about" className="whitespace-nowrap">출처 전체 · 판단 기준</TextLink><UpdatesLink /></PageFooter>
    </>
  );
}
