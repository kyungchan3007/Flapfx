// 12월 동남아 엽서 장 (작업 0436 · 시안 C) — 왼쪽은 기본 hero 와 같은 틀 · 입력칸 · 칩 · 숫자 칸(재사용) · 오른쪽(휴대폰은 아래) 엽서 묶음
import type { PriceLevels } from "@hav/shared/prices";
import type { RateRow, SignalRow } from "../common/destinations";
import { type AskVariant, HeroAsk } from "../hero/hero-ask";
import { HeroDeckProvider } from "../hero/hero-deck";
import "../hero/hero.css";
import "./sea.css";
import { SeaAnnounce } from "./sea-announce";
import { SEA_COPY } from "./sea-copy";
import { SEA_DECK, isSeaHit, seaChips } from "./sea-deck";
import { SeaPostcards } from "./sea-postcards";
import { seaCards, stampDate } from "./sea-view";

const ASK: AskVariant = {
  testid: { search: "sea-search", go: "sea-go", sub: "sea-sub", chip: "sea-chip", suggestCode: "sea-suggest-code" },
  placeholder: SEA_COPY.placeholder,
  button: SEA_COPY.button,
  hint: SEA_COPY.hint,
  chips: seaChips(),
  accepts: isSeaHit,
  facts: { prefix: "sea", live: false, alwaysMine: true },
};

type Props = { rates?: RateRow[]; signals?: SignalRow[]; levels?: PriceLevels | null; windowDays?: number; pageCodes?: readonly string[]; date?: string | null };

export function SeaCardHero({ rates = [], signals = [], levels = null, windowDays = 90, pageCodes = [], date = null }: Props) {
  const cards = seaCards(rates, signals, levels, windowDays);
  return (
    <section data-testid="sea-card" data-surface="dark" aria-labelledby="sea-card-title" className="hp-hero sc-hero bg-surface text-fg">
      <HeroDeckProvider data={{ rates, signals, levels, windowDays, month: SEA_COPY.month, pageCodes }} config={SEA_DECK}>
        <div className="hp-inner">
          <div className="hp-copy">
            <h1 id="sea-card-title" className="hp-h1 hp-rise" data-i="0">
              <span className="text-sun">{SEA_COPY.month}</span>
              {SEA_COPY.titleRest}
            </h1>
            <p className="hp-one hp-rise" data-i="1">
              <span>{SEA_COPY.lede}</span>
              <span className="hp-src">{SEA_COPY.source}</span>
            </p>
            <HeroAsk variant={ASK} />
            <SeaAnnounce cards={cards} />
          </div>
          <SeaPostcards cards={cards} date={stampDate(date)} />
        </div>
      </HeroDeckProvider>
    </section>
  );
}
