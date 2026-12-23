// 통화 상세 — 새 디자인(작업 0219 · 시안 A): 머리(국기 라벨 → "○○(코드) 환율" → 큰 오늘 값 카운트업 → 상태 점 + 글) + 1년 최저 · 최고 · 평균 비행 경로 카드 / 오른쪽 탑승권 "실제로 바꿀 때"(따라옴) → 아래 가로 전체 1년 흐름 → (달러만) 환율과 함께 보는 지표 → 물가 링크 → 둘러보기 표(작업 0540) → 자주 묻는 질문
// 숫자는 빌드 때 받은 값만 (없으면 이유) · 판정은 사이트 신호 규칙(최근 90일 백분위) · 설명 문단 · 변화 표 · 공유는 화면에서 뺌 · 위쪽 검색 · 칩과 목록 자료는 둘러보기 틀(browse-layout)에 있음
import { MORE_LINK } from "@hav/ui/text/more-link";
import type { Fetched } from "@hav/shared/api";
import { currencyName, pegText, rateText, toUnit } from "@hav/shared/currency";
import type { FxHistory, FxRate } from "@hav/shared/fx";
import type { PriceLevels } from "@hav/shared/prices";
import { kstDate } from "@hav/shared/date";
import type { CurrencySignal } from "@hav/shared/signal";
import { countriesOf } from "@hav/shared/travel";
import { currencyPricesPath } from "@/shared/prices/currency-path";
import { pinBasis } from "@/shared/signal/signal-pin-text";
import { emptyProps, fxGiven } from "@/shared/rate/fx-schedule";
import { DataEmpty } from "@hav/ui/feedback/data-empty";
import { FreshnessNote } from "@/shared/rate/freshness-note";
import { BigRateNumber } from "./header/big-rate-number";
import { Converter } from "../converter/converter";
import { ConverterProvider } from "../converter/converter-provider";
import { DetailMore } from "./detail-more";
import { CurrencyMore } from "../more/currency-more";
import { CurrencyKicker } from "./header/currency-kicker";
import { PeriodChart } from "../period-chart/period-chart";
import { BrowseList } from "../browse/browse-list";
import { FxDrivers } from "../fx-drivers/fx-drivers";
import { type DriversInput, fxDriversView } from "../fx-drivers/fx-drivers-view";
import { RangeCard } from "./range/range-card";
import { SwitchFade } from "../switch/switch-fade";
import { FaqSection } from "@/shared/faq/faq-section";
import { unitName } from "./currency-faq";
import { detailFaq } from "./detail-faq";
import { currencyListName, yearStats } from "./detail-view";
import { bigRate } from "./range/redesign";

const DOT = { cheap: "bg-pin-cheap", normal: "bg-pin-line", expensive: "bg-pin-expensive" } as const;

export type DetailData = {
  code: string;
  rate: FxRate | null;
  signal: Fetched<CurrencySignal>;
  history: Fetched<FxHistory>;
  /** 물가 자료 — 쓰는 나라 물가 질문 (못 받았으면 null · 작업 0345) */
  levels?: PriceLevels | null;
  problem: string | null;
  /** 함께 보는 지표 — 달러만 (다른 통화는 없음 · 모두 못 받았으면 null · 작업 0536) */
  drivers?: DriversInput | null;
  /** 지표 표의 원/달러 — 달러만 · 표 기간을 덮는 긴 기록 (1년 그래프 · 통계는 history · 작업 0594) */
  driverHistory?: Fetched<FxHistory>;
};

export function CurrencyDetail({ code, rate, signal, history, levels = null, drivers, driverHistory }: DetailData) {
  const name = currencyName(code);
  // 오늘 환율이 없어도 다른 통화로 갈 수 있게 둘러보기 표는 그림
  if (!rate) {
    return (
      <>
        <DataEmpty {...emptyProps({ screen: "currency", name: `${name}(${code})`, given: fxGiven(code) })} />
        <BrowseList />
      </>
    );
  }
  const t = rateText(rate);
  const big = bigRate(rate);
  const s = signal.ok ? signal.data : null;
  const days = history.ok ? toUnit(history.data.rates, rate.unit) : [];
  const stats = yearStats(days);
  const peg = pegText(code);
  // 긴 기록을 못 받았으면 1년 기록으로
  const tableHistory = driverHistory?.ok ? driverHistory : history;
  const faq = detailFaq({ code, rate, signal, history, levels });
  const unitWord = rate.unit === 1 ? "" : unitName(code);
  const chart = history.ok ? { rates: days, unit: rate.unit, unitText: t.unit, unitWord, lastTone: s?.signal ?? null } : null;
  const tableRates = tableHistory.ok ? tableHistory.data.rates : [];
  const driversView = drivers !== undefined ? fxDriversView(drivers, tableRates, kstDate()) : null;

  // 접지 않는 안내 글 칸은 휴대폰 여백만 줄임 (작업 0643)
  const foldDrivers = !!driversView && !driversView.failed;
  const yearClass = chart ? "mt-12 block" : "mt-12 block max-sm:mt-6";
  const driversClass = foldDrivers ? "mt-12" : "mt-12 max-sm:mt-6";

  return (
    <ConverterProvider rate={rate}>
    <div className="min-w-0">
      <div className="grid gap-8 max-sm:gap-6 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-x-12">
        <div className="min-w-0">
          {/* 환율 자리의 기준 — 통화를 고르면 화면이 이 줄이 메뉴 띠 아래 96px 근처에 오게 올라가고 · 칩의 국기가 이 줄의 국기 자리로 날아옴 (작업 0231) */}
          <div data-testid="currency-kicker">
            <CurrencyKicker code={code} label={`${currencyListName(code)} · ${code}`} />
          </div>
          <h1 data-testid="big-rate" className="mt-4 font-display font-extrabold tracking-display tabular-nums">
            <SwitchFade code={code} delay={100} className="block">
              <span className="block text-[1.375rem] text-fg-2 sm:text-[1.75rem]">
                {name}({code}) 환율
              </span>
            </SwitchFade>
            <span className="mt-1 flex flex-wrap items-baseline text-[clamp(3.25rem,9vw,6.5rem)] leading-[1.05] text-figure tabular-nums max-[320px]:text-[2.5rem]">
              <BigRateNumber code={code} value={big.value} digits={big.digits} suffix={t.unit === "원" ? "원" : ""} />
              {t.unit !== "원" && <span className="ml-1 text-city whitespace-nowrap"> {t.unit}</span>}
            </span>
          </h1>

          {/* 판정은 사이트 신호 규칙 그대로(최근 90일 백분위) — 색 점 + 근거 숫자 한 줄 · 기준일 · 출처는 "실제로 바꿀 때" 카드 아래 줄에 늘 남음(FX-01 · 작업 0298: 판정 설명 두 줄은 지움) */}
          <SwitchFade code={code} delay={240} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
            {s?.signal && (
              <span className="inline-flex items-center gap-2 font-bold text-fg">
                <span aria-hidden className={`size-2.5 rounded-full ${DOT[s.signal]}`} />
                {pinBasis(s.signal, s.percentile)}
              </span>
            )}
            {!s && <span className="text-note">{"신호를 받지 못했습니다"}</span>}
          </SwitchFade>
          {/* 달러에 고정된 통화(디르함 · 리얄 · 바레인 디나르)에만 한 줄 — 나머지 통화는 보이지 않는 자리도 두지 않음 (작업 0298) */}
          {peg && (
            <p data-testid="peg-note" className="mt-2 text-note">
              {peg}
            </p>
          )}
          <FreshnessNote date={rate.date} className="mt-2" />
          {/* 한 줄 답 (작업 0345 · 시안 5-new) — 페이지에 이미 있는 값(오늘 값 · 1년 평균 · 1년 최저)으로만 */}
          {faq.answer && (
            <div data-testid="currency-answer" className="mt-5 border-l-4 border-sun pl-4">
              <p className="text-note">{faq.answer.label}</p>
              {/* 상자 높이 고정(작업 0366): 넓은 화면(lg) 한 줄 · 그보다 좁으면 두 줄 높이를 미리 잡음 — 통화를 바꿔도 상자 · 아래 카드가 움직이지 않음 */}
              <p className="mt-1 min-h-[1lh] text-[1.0625rem] leading-normal font-bold text-fg sm:text-[1.125rem] lg:min-h-[1lh]">{faq.answer.text}</p>
            </div>
          )}

          <div className="mt-8 max-sm:mt-6">
            <RangeCard code={code} stats={stats} rate={rate} unitText={t.unit} />
          </div>
        </div>
        {/* 오른쪽: 실제로 바꿀 때 카드 → 그 아래 "다른 나라 통화 보기"(작업 0356) · 버튼 아래선은 왼쪽 "1년 최저 · 최고" 카드 아래선(둘이 같은 줄 높이 · mt-auto) */}
        <div className="flex min-w-0 flex-col gap-4">
          {/* 카드만 감싸는 칸 — 따라오는(sticky) 환전 카드는 이 칸 안에서만 움직여 버튼을 덮지 않음 (칸은 남는 높이를 채우고 버튼이 그 아래) */}
          <div data-phone-fold className="min-h-0 flex-1">
            <Converter code={code} rate={rate} />
          </div>
          <div className="mt-auto">
            <CurrencyMore />
          </div>
        </div>
      </div>

      {/* 휴대폰은 1년 흐름 · 지표 · 둘러보기를 접고 "더 보기" 시트로 (작업 0643) */}
      <div data-phone-fold={chart ? true : undefined}>
        <SwitchFade code={code} delay={300} className={yearClass}>
          {chart ? <PeriodChart {...chart} /> : <p className="py-6 text-sm text-fg-2">1년 기록을 받지 못했습니다</p>}
        </SwitchFade>
      </div>

      {driversView && (
        <div data-phone-fold={foldDrivers || undefined} className={driversClass}>
          <FxDrivers view={driversView} />
        </div>
      )}

      {/* 링크가 없는 통화도 안 보이는 같은 링크로 자리를 잡아 아래 구간 간격이 같음 (작업 0292) */}
      <p className="mt-8 max-sm:mt-6">
        {countriesOf(code).length > 0 ? (
          <a href={currencyPricesPath(code)} className={MORE_LINK}>
            이 통화 쓰는 나라 물가 보기 ›
          </a>
        ) : (
          <span aria-hidden className={`${MORE_LINK} invisible`}>
            이 통화 쓰는 나라 물가 보기 ›
          </span>
        )}
      </p>

      <div data-phone-fold>
        <BrowseList brief />
      </div>

      <DetailMore code={code} rate={rate} chart={chart} drivers={foldDrivers ? driversView : null} />

      {/* 자주 묻는 질문 (작업 0345 · 시안 6-new) — 처음 두 개 펼침(휴대폰은 모두 닫힘) · 같은 문항이 FAQPage 구조화 자료에도 들어감 */}
      <FaqSection id="currency-faq-t" testId="currency-faq" title={`${name}, 자주 묻는 질문`} items={faq.items} linkText="나라 물가 자세히 보기" track="faq_open_currency" className="max-w-[44rem]" />
    </div>
    </ConverterProvider>
  );
}
