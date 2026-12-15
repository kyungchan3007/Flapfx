// 직구 계산 결과 — 새 디자인(작업 0221 · 시안 A): 세관 꼬리표 한 장 — 위 남색 결론(도장 · 큰 금액 · 한도까지 막대) · 아래 영수증처럼 점선으로 나눈 내역 · 합계 · 예상 안내 (예전 작업 0170 · Figma 05 울트라마린 카드)
// 환율 기준 · 출처는 "적용 환율" 줄에 · 숫자는 계산 결과만 (받지 못하면 빈 값 · 이유) · 도장(기울기 그대로)은 면세 한도 안일 때만 (넘으면 같은 자리에 알림 글)
// 320 미만(최소 270 · 작업 0506): 머리 안쪽 여백 · 넘음 글 크기를 줄여 안내 줄이 h-14 칸 안에 들고, 내역 줄이 더 접히는 만큼 최소 높이를 따로 잡음 · 값은 합산 문장 · 넓은 글꼴까지 잰 가장 큰 높이를 구간 앞 폭 기준으로 덮음(작업 0572: 468~640 은 구간 없이 기본 min-h(44.375rem · 실측 최대 708px)로 덮음(의도) · 339 는 두 구간이 겹치지만 둘 다 내용(838px)보다 커서 안전 · 남은 금액 줄 · 다음에 볼 것 링크가 더해져 폭 구간별 실측 최대 높이로 다시 잼 · 877~1023 도 같은 방식 · 270: 912 · 320: 856 · 396: 732 · 640: 684 · 877: 698px)
// 결과 금액은 입력에 따라 바뀌므로 카운트업하지 않음 (입력할 때마다 숫자가 움직이면 읽기 어려움) · 크기 안정(작업 0208) 유지 — 값이 바뀌어도 카드 · 줄 위치 고정
import { numberText } from "@hav/shared/format";
import type { FxRate } from "@hav/shared/fx";
import { Stamp } from "@hav/ui/data/stamp";
import { RollingNumber } from "@hav/ui/motion/rolling-number";
import { SOURCE_NAME } from "@hav/shared/currency";
import type { CSSProperties, ReactNode } from "react";
import type { CalcResult as Result } from "./calc";
import type { RateSource } from "../common/customs-rate";
import Link from "next/link";
import { CALC_ROW_NAMES, amountEm, leftLine, leftParts, limitWidth, nextLinks, usdWhole } from "./calc-copy";

// 원화 금액 — 값이 있으면 굴러가는 숫자(자리 이름 slot) · 없으면 "—" (작업 0227 · 값이 바뀌면 자리마다 굴러 맞춰짐 · 처음 값은 그대로)
const won = (v: number | null, slot: string): ReactNode => (v == null ? "—" : <RollingNumber slot={slot} value={v} suffix="원" />);

// 390 이하: 금액 글자를 칸 폭(cqw)에 맞춰 줄임 · 12px 아래로는 안 감 (작업 0506)
const FIT = "max-[391px]:text-[length:max(0.75rem,min(var(--cap),calc(100cqw/var(--fit))))]";
// 392 이상: 지금 크기(clamp)와 칸 폭 ÷ 금액 글자 폭 중 작은 값 — 아주 큰 금액이 칸을 넘지 않게 (작업 0574 · 보통 금액은 지금 크기 그대로)
const FIT_WIDE = "min-[392px]:text-[length:min(clamp(2.25rem,6vw,3.5rem),calc(100cqw/var(--fit)))]";
const fitVars = (value: number, cap: string) => ({ "--fit": amountEm(value), "--cap": cap }) as CSSProperties;

export function CalcResult({ result: r, currency, rate, source, dutyRate, combinedSentence = null }: { result: Result | null; currency: string; rate: FxRate | undefined; source?: RateSource; dutyRate: string; /** 하나씩은 한도 안이지만 합치면 넘을 때의 한 줄 (작업 0350 · 합산과세) */ combinedSentence?: string | null }) {
  const rateText = source ? source.label : rate ? `${rate.date} 기준 · ${SOURCE_NAME[rate.source]}` : "환율을 받지 못했습니다";
  // 큰 숫자 = "모두 합쳐 예상"(합계) — 한도 안이면 합계가 물건 값 그대로 · 한도를 넘었는데 합계를 계산할 수 없는 상태(관세율 없음)는 물건 값 그대로 둠(숫자를 지어내지 않음 · 사용자 결정 대기 · 작업 0291)
  const big = r?.ok ? (r.tax?.total ?? r.priceKrw) : 0;
  const left = leftLine(r);
  const parts = left ? leftParts(left) : null;
  const longBig = `${numberText(big)}원`.length > 12;
  return (
    // 폭 구간 높이는 가장 큰 금액($9,999,999,999 · 100%)까지 넣어 잰 값 — 값이 커져 줄이 더 접혀도 카드가 자라지 않음 (작업 0464) · 좁은 폭은 내역 줄이 줄바꿈돼 높이가 달라지므로 폭 구간별 실측 높이(작업 0221 사용자 지적 · 320~427) · 넓은 화면은 입력 묶음과 같은 높이 (바깥은 늘어나는 칸 · 안쪽을 겹쳐 넘치는 글은 칸 안에서 스크롤 · 작업 0200) · 휴대폰은 결과가 나온 상태 높이를 최소로 — 빈칸 없이 · 빈 값 · 오류 · 한도 넘음에도 아래 칸이 움직이지 않게 (작업 0208)
    // 390 이하는 바깥에서 자르지 않음 — 가장 긴 합산 · 넓은 글꼴이 최소 높이를 넘으면 카드가 늘어남 · 둥근 모서리는 위아래 칸이 직접 가짐 (작업 0506)
    <div data-testid="calc-result" className="relative min-h-[44.375rem] max-[285px]:min-h-[57rem] min-[285px]:max-[300px]:min-h-[56.875rem] min-[300px]:max-[320px]:min-h-[54.5625rem] min-[320px]:max-[339px]:min-h-[53.5rem] min-[339px]:max-[350px]:min-h-[52.5rem] min-[350px]:max-[372px]:min-h-[49.5rem] min-[372px]:max-[384px]:min-h-[48.25rem] min-[384px]:max-[396px]:min-h-[47rem] min-[396px]:max-[468px]:min-h-[45.75rem] min-[640px]:max-[760px]:min-h-[42.75rem] min-[760px]:max-[877px]:min-h-[43.3125rem] min-[877px]:max-[1024px]:min-h-[43.625rem] min-w-0 min-[391px]:overflow-hidden rounded-[1.5rem] border border-line bg-card shadow-ticket lg:min-h-[36.3rem]">
      <div className="flex h-full min-h-[inherit] flex-col">
        <div data-testid="calc-tag-top" className="relative bg-pin-ink px-6 pt-5 pb-6 text-foam @container max-[391px]:rounded-t-[calc(1.5rem-1px)] max-[320px]:px-4">
          {/* 도장 · 넘음 글은 같은 높이 칸에 — 한도 안 · 밖이 바뀌어도 아래 줄이 같은 자리 (작업 0208) */}
          <div className="flex h-14 flex-col items-start justify-center">
            {r?.ok && (r.over ? <p className="text-[1.125rem] font-semibold text-sun max-[320px]:text-[0.875rem] max-[320px]:leading-tight">면세 한도 ${r.limitUsd} 넘음 · 세금 붙음</p> : <Stamp className="whitespace-nowrap">면세 한도 안 (${r.limitUsd})</Stamp>)}
            {/* 합계를 못 구할 때만(한도 넘음 · 관세율 없음) 큰 숫자가 물건 값임을 알림 — 같은 h-14 칸 안이라 아래 줄이 밀리지 않음 (작업 0296) */}
            {r?.ok && r.over && r.tax?.total == null && <p className="mt-0.5 text-[0.75rem] leading-[1.2] text-foam">아래 금액은 물건 값입니다 · 관세율을 넣으면 합계로 바뀝니다</p>}
          </div>
          {/* 390 이하는 금액 길이와 상관없이 줄 높이 하나(45px) · 긴 금액은 글자만 줄고 세로 가운데 — 아래 칸이 움직이지 않게 (작업 0506 · 0509) */}
          <p
            className={`mt-2 font-display text-[clamp(2.25rem,6vw,3.5rem)] leading-tight font-extrabold tracking-display text-foam tabular-nums ${r?.ok ? `${FIT} ${FIT_WIDE} max-[391px]:h-[2.8125rem] ${longBig ? "max-[391px]:flex max-[391px]:items-center" : ""}` : ""}`}
            style={r?.ok ? fitVars(big, longBig ? "1.75rem" : "2.25rem") : undefined}
          >
            {/* 긴 금액(열두 글자 넘음)은 휴대폰에서 글자를 줄여 한 줄 — 줄이 바뀌어 카드가 커지지 않게 (작업 0208 lead 리뷰) */}
            {r?.ok ? <RollingNumber slot="big" value={big} suffix="원" className={longBig ? "min-[391px]:max-sm:text-[1.75rem]" : ""} /> : "—원"}
          </p>
          {/* 한도까지 막대 — 채움 = 물건 값 ÷ 한도 (넘으면 가득) · 글은 항상 같은 한 줄 높이 */}
          <div data-testid="calc-limit-bar" data-ratio={r?.ok ? r.ratio : 0} className="mt-4 h-10">
            {r?.ok ? (
              <>
                <div aria-hidden className="h-2 overflow-hidden rounded-full bg-foam/20">
                  <div data-testid="calc-limit-fill" className={`h-full rounded-full ${r.over ? "bg-pin-expensive" : "bg-sun"}`} style={{ width: limitWidth(r.ratio) }} />
                </div>
                <p className="mt-1.5 flex justify-between text-small font-semibold tabular-nums">
                  <RollingNumber slot="usd" prefix="$" value={usdWhole(r.priceUsd)} />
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
            <p data-testid="combined-sentence" className="mt-2 text-small font-semibold text-sun">
              {combinedSentence}
            </p>
          )}
        </div>
        <div data-testid="calc-tag-bottom" className="flex-1 bg-card px-6 py-5 text-fg max-[391px]:@container max-[391px]:rounded-b-[calc(1.5rem-1px)]">
          {left && (
            <p data-testid="calc-left" className="mb-3 flex h-11 items-center gap-2 overflow-hidden rounded-xl bg-surface-2 px-3.5 text-small font-semibold whitespace-nowrap text-fg">
              <span aria-hidden className={`size-2 flex-none rounded-full ${left.tone === "ok" ? "bg-pin-cheap" : "bg-pin-expensive"}`} />
              <span>
                {parts?.amount && <b className="font-extrabold tabular-nums">{parts.amount}</b>}
                {parts?.rest}
              </span>
            </p>
          )}
          {r?.ok && (
            <dl className="text-small">
              <Row k={CALC_ROW_NAMES.goods} v={won(r.priceKrw, "price")} amount={r.priceKrw} />
              <Row k={CALC_ROW_NAMES.taxable} v={r.tax ? won(r.tax.taxableKrw, "taxable") : "0원"} amount={r.tax?.taxableKrw} />
              <Row k={`관세${r.tax && dutyRate ? ` (${dutyRate}%)` : ""}`} v={won(r.tax ? r.tax.duty : 0, "duty")} amount={r.tax?.duty} />
              <Row k={CALC_ROW_NAMES.vat} v={won(r.tax ? r.tax.vat : 0, "vat")} amount={r.tax?.vat} />
              <Row k="적용 환율" v={rateText} />
              <Row k="모두 합쳐 예상" v={r.tax ? (r.tax.total === null ? "관세율을 넣으면 계산합니다" : won(r.tax.total, "total")) : won(r.priceKrw, "total")} amount={r.tax ? r.tax.total : r.priceKrw} total soft={r.tax?.total === null} />
            </dl>
          )}
          {r?.ok && (
            <nav aria-label="다음에 볼 것" className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              {nextLinks(currency).map((l) => (
                <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-small font-bold whitespace-nowrap text-fg underline-offset-2 hover:underline">
                  {l.label}
                </Link>
              ))}
            </nav>
          )}
          <p className="mt-4 text-small text-fg-2">예상 금액입니다 · 세금은 통관 때 확정</p>
        </div>
      </div>
    </div>
  );
}

type RowName = (typeof CALC_ROW_NAMES)[keyof typeof CALC_ROW_NAMES];

function Row({ k, v, amount = null, total = false, soft = false }: { k: string | RowName; v: ReactNode; /** 금액 칸이면 그 값 — 좁은 폭에서 글자 크기를 맞춤 */ amount?: number | null; total?: boolean; soft?: boolean }) {
  return (
    <div className={`flex flex-wrap items-baseline justify-between gap-x-4 py-2.5 ${total ? "mt-1 border-t-2 border-fg pt-4 text-[1rem] font-bold" : "border-b border-dashed border-line"}`}>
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
      <dd className={`min-w-0 text-right ${total ? `${soft ? "text-[1rem]" : "text-[1.375rem]"} font-bold tabular-nums` : "font-semibold"} ${amount == null ? "" : FIT}`} style={amount == null ? undefined : fitVars(amount, total ? "1.375rem" : "var(--text-small)")}>
        {v}
      </dd>
    </div>
  );
}
