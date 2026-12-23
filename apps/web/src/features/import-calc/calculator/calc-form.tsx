"use client";

// 직구 계산기 화면 — 입력은 이 화면 상태에만 (보내지 않음 · 저장하지 않음 IMP-01) · 결과 옆에 환율 기준일 · 출처 (IMP-02) · "예상" 안내 (IMP-04)
import { currencyName } from "@hav/shared/currency";
import { Input, Select, UnitInput } from "@hav/ui/form/field";
import type { MouseEvent, ReactNode } from "react";
import { openByHash } from "@/shared/more/use-more-hash";
import { DetailSheet } from "@/shared/sheet/detail-sheet";
import { useChipSheet } from "@/shared/sheet/use-chip-sheet";
import { MONEY, RATE } from "@hav/ui/lib/input/input-filter";
import { useInputFilter } from "@hav/ui/hooks/input/use-input-filter";
import { errorId, errorProps, noteId, summaryLine } from "./calc-copy";
import { CalcResult } from "./calc-result";
import { ADD_ITEM_LABEL, COMBINED_DETAIL, COMBINED_LABEL, COMBINED_NOTE } from "./combined";
import { DUTY_FREE_USD, ROUTE_LABEL, type Route } from "./rules";
import type { useCalcForm } from "./use-calc-form";

// 휴대폰 결과 줄 — 메뉴 아래 붙음 · 높이 고정 56px
const SUMMARY_BAR = [
  "press-fade sticky top-(--hav-nav-h) z-30 mb-4 flex h-14 w-full cursor-pointer items-center justify-between gap-3 overflow-hidden whitespace-nowrap",
  "rounded-[0.625rem] bg-pin-ink px-5 text-left ring-1 ring-card/40 text-small leading-snug font-semibold text-sun max-[320px]:gap-2 max-[320px]:px-3 sm:hidden",
].join(" ");

// 입력 상태는 위(calc-page)에서 한 번 만들어 내려받음 — 맨 위 큰 문장(사진 위)이 같은 입력으로 바뀌어야 해서 (작업 0175)
export function CalcForm({ form }: { form: ReturnType<typeof useCalcForm> }) {
  const { codes, input, result, announce, rate, source, set, err, example, extras, combined, extraError, canAdd, addItem, removeItem, setExtra } = form;
  const field = useInputFilter();
  const sheet = useChipSheet(); // 휴대폰 결과 줄 → 결과 시트 (작업 0643)
  const { btnRef, open, show, choose } = sheet;
  const resultProps = { result, currency: input.currency, rate, source, dutyRate: input.dutyRate, combinedSentence: combined?.sentence ?? null };

  /** 시트 안 "이번 주 과세환율 보기" — 결과 시트를 먼저 닫고 · 접힌 칸이면 그 시트를 엶 */
  const toCustoms = async (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    await choose("");
    // 결과 줄로 초점이 돌아간 다음에 열어야 새 시트의 초점을 뺏지 않음
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const target = document.getElementById("customs");
        if (target && target.getClientRects().length > 0) target.scrollIntoView();
        else openByHash("customs");
      }),
    );
  };
  return (
    <>
      {/* 휴대폰 — 결과가 두 번째 화면이라 폼 위에 요약 한 줄 · 높이 고정(글만 바뀜) (작업 0208) */}
      {/* 누르면 결과 시트 · 메뉴 바로 아래에 붙어 따라옴 (작업 0643) */}
      <button
        ref={btnRef}
        type="button"
        data-testid="calc-summary"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
        className={SUMMARY_BAR}
      >
        <span className="min-w-0 truncate">{summaryLine(result)}</span>{" "}
        <span className="shrink-0 underline underline-offset-4 [@media(scripting:none)]:hidden">결과 보기</span>
      </button>
      <DetailSheet sheet={sheet} id="calc-result-sheet" title="계산 결과">
        <CalcResult {...resultProps} inSheet onCustoms={toCustoms} />
      </DetailSheet>
      {/* 입력 카드는 세 구역(물건 / 보내는 곳 / 더 정확하게 (선택)) + 구역 제목 + 구역 사이 1px 선 · 넓은 화면은 결과 카드와 같은 높이로 늘리고 남는 높이를 구역 ↔ 선 사이 네 곳에 똑같이(space-between · 최소 20px · 위아래 안쪽 여백 28px) · 구역 안 간격은 그대로 (작업 0259 · 시안 31 B안 · 0256 의 64px 방식을 바꿈) */}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch max-sm:[&_:is(input,select)]:scroll-mt-[calc(var(--hav-nav-h)+4.5rem)]">
      <form data-testid="calc-input" className="flex flex-col gap-5 rounded-[1.5rem] border border-line bg-card px-6 py-7 shadow-ticket lg:justify-between" onSubmit={(e) => e.preventDefault()} aria-label="직구 계산 입력">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-3.5 block p-0 text-[0.9375rem] font-bold text-fg">물건</legend>
          <div className="grid gap-4 lg:grid-cols-2">
        <Field label="통화" htmlFor="currency">
          <Select id="currency" value={input.currency} onChange={set("currency")}>
            {codes.map((c) => (
              <option key={c} value={c}>
                {currencyName(c)} {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="물건 값" hint="현지 세금 · 현지 배송비까지 넣은 값" htmlFor="price" error={err("price")} note={field.note("price")} badge={example}>
          <UnitInput unit={input.currency} id="price" inputMode="decimal" autoComplete="off" {...field.bind(input.price, set("price"), MONEY, "price")} {...errorProps("price", err("price"), field.note("price"))} placeholder="180" />
        </Field>
          </div>
          {/* 같은 판매자에게 같은 날 산 물건 (작업 0350 · 합산과세 · 고시 제68조) — 해당하는 물건만 더하면 합계로 면세 한도를 봄 */}
          <div data-testid="combined-items" className="mt-4">
            <p className="text-small font-bold text-fg">{COMBINED_LABEL}</p>
            <p data-testid="combined-note" className="mt-1 text-note">
              {COMBINED_NOTE}
            </p>
            <details data-testid="combined-detail" className="mt-1 text-note">
              <summary className="press-fade cursor-pointer font-semibold text-accent">합산과세란</summary>
              <p className="mt-1">{COMBINED_DETAIL}</p>
            </details>
            {extras.map((value, i) => (
              <div key={i} data-testid="combined-item" className="mt-3">
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <UnitInput
                      unit={input.currency}
                      aria-label={`더한 물건 ${i + 1} 값`}
                      inputMode="decimal"
                      autoComplete="off"
                      {...field.bind(value, (e) => setExtra(i, e.target.value), MONEY, `extra-${i}`)}
                      aria-invalid={extraError?.index === i}
                      aria-describedby={extraError?.index === i ? errorId(`extra-${i}`) : field.note(`extra-${i}`) ? noteId(`extra-${i}`) : undefined}
                    />
                  </div>
                  <button type="button" data-testid="combined-remove" aria-label="물건 지우기" onClick={() => removeItem(i)} className="press tap-44 grid size-11 shrink-0 place-items-center rounded-[0.875rem] border-2 border-field-line text-fg-2 hover:border-cheap/60 hover:text-fg">
                    <span aria-hidden>✕</span>
                  </button>
                </div>
                {/* 오류 · 한도 안내 자리는 늘 한 줄 — 글이 떠도 아래가 밀리지 않음 */}
                <p className="mt-1.5 min-h-5 text-small">
                  {extraError?.index === i ? (
                    <span id={errorId(`extra-${i}`)} className="text-expensive">{extraError.reason}</span>
                  ) : (
                    field.note(`extra-${i}`) && <span id={noteId(`extra-${i}`)} className="text-expensive">{field.note(`extra-${i}`)}</span>
                  )}
                </p>
              </div>
            ))}
            <button type="button" data-testid="combined-add" disabled={!canAdd} onClick={addItem}
              className="press tap-44 mt-3 inline-flex min-h-11 items-center rounded-pill border-2 border-field-line px-4 text-small font-bold text-fg hover:border-cheap/60 disabled:cursor-not-allowed disabled:opacity-50">
              {ADD_ITEM_LABEL}
            </button>
          </div>
        </fieldset>
        <div aria-hidden className="h-px shrink-0 bg-line" />
        {/* 보내는 곳 — 드롭다운 대신 두 줄 선택지 (시안 A · 작업 0221) — 한도 차이(200 · 150달러)가 바로 보임 · 화살표 키 · radiogroup · 고른 쪽은 짙은 테두리 + 오른쪽 동그라미 */}
        <div>
          <p id="route-label" aria-hidden className="mb-3.5 text-[0.9375rem] font-bold text-fg">
            보내는 곳
          </p>
          <div role="radiogroup" aria-label="보내는 곳" className="grid gap-2">
            {(Object.keys(ROUTE_LABEL) as Route[]).map((k) => {
              const on = input.route === k;
              return (
                <label key={k} data-ring-host className={`relative flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-[0.875rem] border-2 bg-card px-4 text-base text-fg ${on ? "transition-colors border-fg font-semibold" : "press-fade border-field-line hover:border-cheap/60"}`}>
                  <input type="radio" name="route" value={k} checked={on} onChange={set("route")} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                  <span>
                    {ROUTE_LABEL[k]} · {DUTY_FREE_USD[k]}달러
                  </span>
                  <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-cheap" : "border-field-line"}`}>
                    {on && <span data-testid="route-dot" className="size-2.5 rounded-full bg-cheap" />}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
        <div data-phone-fold aria-hidden className="h-px shrink-0 bg-line" />
        <fieldset data-phone-fold className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-3.5 block p-0 text-[0.9375rem] font-bold text-fg">더 정확하게 (선택)</legend>
          <DetailFields form={form} field={field} />
        </fieldset>
      </form>

      <div data-phone-fold className="grid min-w-0">
        <CalcResult {...resultProps} />
      </div>
      {/* 낭독기 알림 — 결과 카드 전체가 아니라 요약 한 줄만 (작업 0461) */}
      <p data-testid="calc-announce" className="sr-only" aria-live="polite" aria-atomic="true">
        {announce}
      </p>
      <p data-testid="input-max-announce" className="sr-only" aria-live="polite">
        {field.announce}
      </p>
      </div>
    </>
  );
}

type FormState = ReturnType<typeof useCalcForm>;

/** 배송비 · 관세율 두 칸 — 시트 안은 id 를 다르게 */
function DetailFields({ form, field, idPrefix = "" }: { form: FormState; field: ReturnType<typeof useInputFilter>; idPrefix?: string }) {
  const { input, set, err } = form;
  const shipping = `${idPrefix}shipping`;
  const duty = `${idPrefix}duty`;
  return (
    <div className="@container grid gap-4 lg:grid-cols-2">
      <Field label="국제 배송비" hint="한도를 넘을 때만 세금에 더합니다" htmlFor={shipping} error={err("shipping")} note={field.note("shipping")} reserve>
        <Input id={shipping} inputMode="decimal" autoComplete="off" {...field.bind(input.shipping, set("shipping"), MONEY, "shipping")} {...errorProps(shipping, err("shipping"), field.note("shipping"))} placeholder="모르면 비워 두세요" />
      </Field>
      <Field label="관세율 (%)" hint="품목마다 다릅니다" htmlFor={duty} error={err("dutyRate")} note={field.note("duty")} reserve>
        <Input id={duty} inputMode="decimal" autoComplete="off" {...field.bind(input.dutyRate, set("dutyRate"), RATE, "duty")} {...errorProps(duty, err("dutyRate"), field.note("duty"))} placeholder="모르면 비워 두세요" />
      </Field>
    </div>
  );
}

/** "더 정확하게" 시트 안 — 입력 상태는 본문과 같은 form */
export function DetailFieldsSheet({ form }: { form: FormState }) {
  const field = useInputFilter();
  return (
    <>
      <DetailFields form={form} field={field} idPrefix="sheet-" />
      <p data-testid="input-max-announce" className="sr-only" aria-live="polite">
        {field.announce}
      </p>
    </>
  );
}

// 힌트 · 오류는 같은 자리(한 줄 높이 · 안내가 접히는 좁은 폭에서만 두 줄) — 오류 글도 한 줄 길이라 오류가 떠도 칸이 커지지 않음 (작업 0200 · 0208 에서 두 줄 자리를 줄여 아래 빈칸을 없앰) · 보내는 곳은 두 칸 폭
function Field({ label, hint, htmlFor, error, note, wide, badge, reserve, children }: { label: string; hint?: string; htmlFor: string; error?: string | null; /** 입력 한도 안내 */ note?: string | null; wide?: boolean; badge?: boolean; reserve?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-note">
          {label}
        </label>
        {badge !== undefined &&
          (badge ? (
            <span data-testid="calc-example" className="text-small font-semibold text-cheap">
              예시 값입니다. 바꿔 넣어 보세요
            </span>
          ) : (
            // 같은 글을 안 보이게 두어 자리만 잡음 — 예시 표시가 사라져도 줄 높이가 같아 칸 · 아래 구간이 밀리지 않음 (작업 0208 · 0282)
            <span aria-hidden className="invisible text-small font-semibold">
              예시 값입니다. 바꿔 넣어 보세요
            </span>
          ))}
      </div>
      <div className="mt-1.5">{children}</div>
      {(hint || error) && (
        <p id={error ? errorId(htmlFor) : undefined} className={`mt-1.5 min-h-5 text-small ${reserve ? "sm:@max-[450px]:min-h-10" : ""} ${error ? "text-expensive" : "text-fg-2"}`}>
          {error ??
            (note ? (
              // 힌트 자리를 안 보이게 남겨 두 줄 힌트가 한 줄 안내로 바뀌어도 높이가 같음
              <span className="grid">
                <span aria-hidden className="invisible col-start-1 row-start-1">{hint}</span>
                <span id={noteId(htmlFor)} className="col-start-1 row-start-1 text-expensive">{note}</span>
              </span>
            ) : (
              hint
            ))}
        </p>
      )}
    </div>
  );
}
