// 직구 계산 결과 — 새 디자인(작업 0221 · 시안 A): 세관 꼬리표 한 장
// 위 남색 결론(도장 · 큰 금액 · 한도까지 막대) · 아래 영수증처럼 점선으로 나눈 내역 · 합계 · 예상 안내
// 환율 기준 · 출처는 "적용 환율" 줄에 · 숫자는 계산 결과만 (받지 못하면 빈 값 · 이유) · 도장은 면세 한도 안일 때만 (넘으면 같은 자리에 알림 글)
// 문구 · 색 · 글자 크기 판단은 calc-result-view.ts (작업 0584)
// 높이: 한 칸 그리드에 실제 카드와 "가장 큰 상태"의 숨긴 카드를 겹침 — 값 · 상태가 바뀌어도 카드 높이와 아래 칸이 그대로 (작업 0208 · 0464 · 0584)
// 결과 금액은 입력에 따라 바뀌므로 카운트업하지 않음 (입력할 때마다 숫자가 움직이면 읽기 어려움)
import { Stamp } from "@hav/ui/data/stamp";
import { RollingNumber } from "@hav/ui/motion/rolling-number";
import type { FxRate } from "@hav/shared/fx";
import { numberText } from "@hav/shared/format";
import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import type { CalcResult as Result } from "./calc";
import type { RateSource } from "../common/customs-rate";
import { CALC_ROW_NAMES, limitWidth, nextLinks, usdWhole } from "./calc-copy";
import { BIG_HEIGHT, type CalcResultView, FIT, TALLEST, calcResultView, fitVars } from "./calc-result-view";

type Props = {
  result: Result | null;
  currency: string;
  rate: FxRate | undefined;
  source?: RateSource;
  dutyRate: string;
  /** 하나씩은 한도 안이지만 합치면 넘을 때의 한 줄 (작업 0350 · 합산과세) */
  combinedSentence?: string | null;
};

type SheetProps = { /** 결과 시트 안 — 높이 맞춤용 숨긴 층 없이 (작업 0643) */ inSheet?: boolean; /** #customs 링크를 누를 때 */ onCustoms?: (e: MouseEvent) => void };

export function CalcResult({ combinedSentence = null, inSheet = false, onCustoms, ...input }: Props & SheetProps) {
  if (inSheet) {
    return (
      <div data-testid="calc-result" className="relative grid min-w-0 grid-cols-1 overflow-hidden rounded-[1.5rem] border border-line bg-card">
        <Ticket result={input.result} view={calcResultView(input)} combinedSentence={combinedSentence} onCustoms={onCustoms} />
      </div>
    );
  }
  return (
    // 넓은 화면은 입력 묶음과 같은 높이 · 390 이하는 바깥에서 자르지 않음 — 둥근 모서리는 위아래 칸이 직접 가짐 (작업 0506)
    <div data-testid="calc-result" className="relative grid min-w-0 grid-cols-1 rounded-[1.5rem] border border-line bg-card shadow-ticket min-[391px]:overflow-hidden lg:min-h-[36.3rem]">
      <Ticket result={input.result} view={calcResultView(input)} combinedSentence={combinedSentence} />
      {/* 높이만 잡는 숨긴 층 — 보이지 않고 화면 읽기 · 초점 · 클릭에서 빠짐 · data-testid 없음 */}
      <div aria-hidden inert className="pointer-events-none invisible grid min-w-0 [grid-area:1/1]">
        <Ticket result={TALLEST.result} view={calcResultView(TALLEST)} combinedSentence={null} ghost />
      </div>
    </div>
  );
}

/** 숨긴 층의 금액 · 날짜 글 — CSS 로 그려 첫 HTML 의 본문 글에 남지 않음 (작업 0619) · 글꼴 · 줄바꿈은 같음 */
function Drawn({ text, className = "" }: { text: string; className?: string }) {
  return <span data-text={text} className={`before:content-[attr(data-text)] ${className}`} />;
}

/** 굴러가는 숫자 · 숨긴 층은 같은 크기의 고정 글 */
function Num({ ghost, value, slot, prefix = "", suffix = "", className = "" }: { ghost: boolean; value: number; slot: string; prefix?: string; suffix?: string; className?: string }) {
  if (!ghost) return <RollingNumber slot={slot} value={value} prefix={prefix} suffix={suffix} className={className} />;
  return (
    <span className={`inline-flex items-center whitespace-nowrap tabular-nums ${className}`}>
      <Drawn text={`${prefix}${numberText(value)}${suffix}`} className="leading-[1.18em]" />
    </span>
  );
}

/** 꼬리표 한 장 — ghost 는 높이용 (data-testid · 링크 · 굴러가는 숫자 없음) */
function Ticket({ result: r, view, combinedSentence, ghost = false, onCustoms }: { result: Result | null; view: CalcResultView; combinedSentence: string | null; ghost?: boolean; onCustoms?: (e: MouseEvent) => void }) {
  const id = (name: string) => (ghost ? undefined : name);
  return (
    <div className="flex min-w-0 flex-col [grid-area:1/1]">
      <TicketTop id={id} result={r} view={view} combinedSentence={combinedSentence} ghost={ghost} />
      <TicketBottom id={id} result={r} view={view} ghost={ghost} onCustoms={onCustoms} />
    </div>
  );
}

type Part = { id: (name: string) => string | undefined; result: Result | null; view: CalcResultView; ghost: boolean };

function TicketTop({ id, result: r, view, combinedSentence, ghost }: Part & { combinedSentence: string | null }) {
  return (
    <div data-testid={id("calc-tag-top")} className="relative bg-pin-ink px-6 pt-5 pb-6 text-foam @container max-[391px]:rounded-t-[calc(1.5rem-1px)] max-[320px]:px-4">
      {/* 도장 · 넘음 글은 같은 높이 칸에 — 한도 안 · 밖이 바뀌어도 아래 줄이 같은 자리 (작업 0208) */}
      <div className="flex h-14 flex-col items-start justify-center">
        {r?.ok &&
          (r.over ? (
            <p className="text-[1.125rem] font-semibold text-sun max-[320px]:text-[0.875rem] max-[320px]:leading-tight">면세 한도 ${r.limitUsd} 초과 · 세금 붙음</p>
          ) : (
            <Stamp className="whitespace-nowrap">면세 한도 이내 (${r.limitUsd})</Stamp>
          ))}
        {/* 합계를 못 구할 때만(한도 넘음 · 관세율 없음) 큰 숫자가 물건 값임을 알림 — 같은 h-14 칸 안 (작업 0296) */}
        {view.totalMissing && <p className="mt-0.5 text-[0.75rem] leading-[1.2] text-foam">아래 금액은 물건 값입니다 · 관세율을 넣으면 합계로 바뀝니다</p>}
      </div>
      {/* 숨긴 층의 큰 숫자는 줄이지 않은 크기 — 어떤 금액보다 낮아지지 않게 */}
      <p
        className={`mt-2 font-display text-[clamp(2.25rem,6vw,3.5rem)] leading-tight font-extrabold tracking-display text-foam tabular-nums ${ghost ? BIG_HEIGHT : view.bigBoxClass}`}
        style={ghost ? undefined : view.bigBoxStyle}
      >
        {r?.ok ? <Num ghost={ghost} slot="big" value={ghost ? 0 : view.big} suffix="원" className={ghost ? "" : view.bigNumberClass} /> : "—원"}
      </p>
      {/* 한도까지 막대 — 채움 = 물건 값 ÷ 한도 (넘으면 가득) · 글은 항상 같은 한 줄 높이 */}
      <div data-testid={id("calc-limit-bar")} data-ratio={ghost ? undefined : r?.ok ? r.ratio : 0} className="mt-4 h-10">
        {r?.ok ? (
          <>
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-foam/20">
              <div data-testid={id("calc-limit-fill")} className={`h-full rounded-full ${view.barClass}`} style={{ width: limitWidth(r.ratio) }} />
            </div>
            <p className="mt-1.5 flex justify-between text-small font-semibold tabular-nums">
              <Num ghost={ghost} slot="usd" prefix="$" value={usdWhole(r.priceUsd)} />
              <span>한도 ${r.limitUsd}</span>
            </p>
          </>
        ) : (
          <>
            {!r && <p className="text-small">물건 값을 넣으면 면세 한도 안인지 바로 보여 드립니다</p>}
            {r && !r.ok && <p className="text-small font-semibold text-sun">{r.reason}</p>}
          </>
        )}
      </div>
      {combinedSentence && (
        <p data-testid={id("combined-sentence")} className="mt-2 text-small font-semibold text-sun">
          {combinedSentence}
        </p>
      )}
    </div>
  );
}

function TicketBottom({ id, result: r, view, ghost, onCustoms }: Part & { onCustoms?: (e: MouseEvent) => void }) {
  const { left, amounts } = view;
  const won = (v: number | null, slot: string): ReactNode => (v == null ? "—" : <Num ghost={ghost} slot={slot} value={v} suffix="원" />);
  const List = ghost ? "div" : "dl";
  const Nav = ghost ? "div" : "nav";
  return (
    <div data-testid={id("calc-tag-bottom")} className="flex-1 bg-card px-6 py-5 text-fg max-[391px]:@container max-[391px]:rounded-b-[calc(1.5rem-1px)]">
      {left && (
        <p data-testid={id("calc-left")} className="mb-3 flex h-11 items-center gap-2 overflow-hidden rounded-xl bg-surface-2 px-3.5 text-small font-semibold whitespace-nowrap text-fg">
          <span aria-hidden className={`size-2 flex-none rounded-full ${left.dotClass}`} />
          <span>
            {left.amount && <b className="font-extrabold tabular-nums">{ghost ? <Drawn text={left.amount} /> : left.amount}</b>}
            {left.rest}
          </span>
        </p>
      )}
      {r?.ok && (
        <List className="text-small">
          <Row k={CALC_ROW_NAMES.goods} v={won(amounts.price, "price")} amount={amounts.price} />
          <Row k={CALC_ROW_NAMES.taxable} v={amounts.taxable == null ? "0원" : won(amounts.taxable, "taxable")} amount={amounts.taxable} />
          <Row k={view.dutyName} v={won(amounts.duty, "duty")} amount={r.tax?.duty} />
          <Row k={CALC_ROW_NAMES.vat} v={won(amounts.vat, "vat")} amount={r.tax?.vat} />
          <Row k="적용 환율" v={ghost ? <Drawn text={view.rateText} /> : view.rateText} />
          <Row k="모두 합쳐 예상" v={view.totalMissing ? "관세율을 넣으면 계산합니다" : won(amounts.total, "total")} amount={amounts.total} total soft={view.totalMissing} />
        </List>
      )}
      {r?.ok && (
        <Nav aria-label={ghost ? undefined : "다음에 볼 것"} className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {nextLinks(view.currency).map((l) => {
            const className = "inline-flex min-h-11 items-center text-small font-bold whitespace-nowrap text-fg underline-offset-2 hover:underline";
            return ghost ? (
              <span key={l.href} className={className}>
                {l.label}
              </span>
            ) : (
              <Link key={l.href} href={l.href} onClick={l.href === "#customs" ? onCustoms : undefined} className={`press-fade ${className}`}>
                {l.label}
              </Link>
            );
          })}
        </Nav>
      )}
      <p className="mt-4 text-note">예상 금액입니다 · 세금은 통관 때 확정</p>
    </div>
  );
}

type RowName = (typeof CALC_ROW_NAMES)[keyof typeof CALC_ROW_NAMES];
/** amount — 금액 칸이면 그 값 (좁은 폭에서 글자 크기를 맞춤) */
type RowProps = { k: string | RowName; v: ReactNode; amount?: number | null; total?: boolean; soft?: boolean };

function Row({ k, v, amount = null, total = false, soft = false }: RowProps) {
  const rowClass = total ? "mt-1 border-t-2 border-fg pt-4 text-[1rem] font-bold" : "border-b border-dashed border-line";
  const valueClass = total ? `${soft ? "text-[1rem]" : "text-[1.375rem]"} font-bold tabular-nums` : "font-semibold";
  return (
    <div className={`flex flex-wrap items-baseline justify-between gap-x-4 py-2.5 ${rowClass}`}>
      <dt className={`min-w-0 ${total ? "" : "text-fg-2"}`}>
        {typeof k === "string" ? (
          k
        ) : (
          <>
            <span className="max-sm:hidden">{k.long}</span>
            <span className="sm:hidden">
              {k.short}
              {k.sub && <small className="mt-0.5 block text-[0.75rem] leading-[1.3] font-medium text-fg-2">{k.sub}</small>}
            </span>
          </>
        )}
      </dt>
      <dd className={`min-w-0 text-right ${valueClass} ${amount == null ? "" : FIT}`} style={amount == null ? undefined : fitVars(amount, total ? "1.375rem" : "var(--text-small)")}>
        {v}
      </dd>
    </div>
  );
}
