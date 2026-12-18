"use client";

// hero 왼쪽 입력창 · 칩 · 고른 곳 숫자 칸 (작업 0380 · 0393) — 그리기만 (상태는 use-hero-ask) · 기존 여행지 고르기와 같은 상태라 여기서 고르면 아래 탑승권 카드도 같은 나라로 바뀜
import type { DestinationHit } from "@/shared/trip/destination-search";
import { Flag } from "@hav/ui/data/flag";
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { NO_DIGITS } from "@hav/ui/lib/input/input-filter";
import { useInputFilter } from "@hav/ui/hooks/input/use-input-filter";
import { HERO_GUIDE } from "../timing/hero-guide";
import { HeroPickFacts, type PickFactsOptions } from "./hero-pick-facts";
import { useFinishOnFocus } from "./ask/use-finish-on-focus";
import { useHeroAsk } from "./use-hero-ask";

/** 다른 장(작업 0436 · 12월 동남아)이 같은 입력칸 · 칩 · 숫자 칸을 쓸 때 바꾸는 것 — 렌더마다 바뀌지 않는 값 */
export type AskVariant = {
  testid: { search: string; go: string; sub: string; chip: string; suggestCode: string };
  placeholder: string;
  button: string;
  hint: string;
  chips?: DestinationHit[];
  /** 제안 만들기 · 제안 오른쪽 공항 코드 */
  find?: (query: string) => DestinationHit[];
  codeOf?: (city: string) => string | null;
  facts?: PickFactsOptions;
};
const BASE: AskVariant = {
  testid: { search: "hero-search", go: "hero-go", sub: "hero-sub", chip: "hero-chip", suggestCode: "hero-suggest-code" },
  placeholder: HERO_GUIDE.placeholder,
  button: HERO_GUIDE.button,
  hint: HERO_GUIDE.hint,
};

export function HeroAsk({ variant: v = BASE }: { variant?: AskVariant }) {
  const { mountInput, ...a } = useHeroAsk({ chips: v.chips, find: v.find, codeOf: v.codeOf });
  const riseRef = useFinishOnFocus<HTMLDivElement>();
  const field = useInputFilter();
  return (
    <div ref={riseRef} className="hp-ask-wrap">
      <div className="hp-ask-box hp-rise" data-i="2">
        <form
          className="hp-ask"
          data-surface="light"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            a.submit();
          }}
        >
          <input
            ref={mountInput}
            data-testid={v.testid.search}
            role="combobox"
            type="search"
            autoComplete="off"
            spellCheck={false}
            aria-label={v.placeholder}
            aria-autocomplete="list"
            aria-expanded={a.expanded}
            aria-controls={a.expanded ? a.ids.list : undefined}
            aria-activedescendant={a.activeId}
            placeholder={v.placeholder}
            {...field.bind(a.query, a.onChange, NO_DIGITS)}
            onKeyDown={a.onKey}
          />
          <button type="submit" className="press" data-testid={v.testid.go}>
            {v.button}
          </button>
        </form>
        {a.expanded && (
          <ul id={a.ids.list} role="listbox" aria-label="도시 · 나라 제안" className="hp-list">
            {a.hits.map(({ hit, code }, i) => (
              <li
                key={`${hit.country}-${hit.city}`}
                id={a.ids.option(i)}
                className="press-fade"
                role="option"
                aria-selected={i === a.active}
                onClick={() => a.pick(hit)}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => i !== a.active && a.setActive(i)}
                data-active={String(i === a.active)}
              >
                <span>{hit.label}</span>
                <span data-testid={v.testid.suggestCode} className="hp-code-sug">
                  {code}
                </span>
              </li>
            ))}
          </ul>
        )}
        {a.empty && (
          <p role="status" className="hp-empty">
            찾는 여행지가 없습니다
          </p>
        )}
      </div>
      <p data-testid={v.testid.sub} className="hp-hint hp-rise" data-i="2">{v.hint}</p>
      <ul aria-label="자주 찾는 곳" className="hp-chips hp-rise" data-i="3">
        {a.chips.map((hit) => (
          <li key={`${hit.country}-${hit.city}`}>
            <button type="button" className="press" data-testid={v.testid.chip} data-city={hit.city} aria-pressed={a.isPicked(hit)} onClick={() => a.pick(hit)}>
              <Flag country={TRAVEL_COUNTRIES[hit.country]?.flag ?? null} label={`${TRAVEL_COUNTRIES[hit.country]?.name ?? hit.city} 국기`} className="h-3.5 w-5 shrink-0" />
              {hit.city}
            </button>
          </li>
        ))}
      </ul>
      <HeroPickFacts {...v.facts} />
    </div>
  );
}
