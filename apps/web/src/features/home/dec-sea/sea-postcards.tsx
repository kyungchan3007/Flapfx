"use client";

// 엽서 묶음 (작업 0436 · 시안 C) — 그리기만 · 넘김은 탑승권과 같은 덱(use-hero-deck) · 맨 앞 엽서만 읽히고 뒤 장은 aria-hidden · 글자는 cqw
import { deckSlot } from "../hero/hero-pass";
import { useHeroDeckValue } from "../hero/use-hero-deck-context";
import { SeaArt } from "./sea-art";
import { SEA_COPY } from "./sea-copy";
import { SeaValue } from "./sea-value";
import type { SeaCard } from "./sea-view";

export function SeaPostcards({ cards, date }: { cards: SeaCard[]; /** 환율 날짜 "12.02" */ date: string }) {
  const deck = useHeroDeckValue();
  return (
    <div className="sc-stack">
      {cards.map((c) => {
        const front = deck.order[0] === c.code;
        return (
          <article key={c.code} data-testid="sea-postcard" data-city={c.city} data-front={String(front)} data-s={deckSlot(deck.order, deck.leaving, c.code, deck.to)} aria-hidden={!front} aria-label={`${c.city} 엽서`} className="sc-card">
            <div className="sc-pic" aria-hidden="true">
              <SeaArt code={c.code} />
              <span className="sc-code">{c.code}</span>
            </div>
            <div className="sc-txt">
              <p className="sc-city">
                {c.city}, {c.countryName}
              </p>
              <p className="sc-to">{SEA_COPY.postcardFrom}</p>
              <p className="sc-stamp">
                <b>{c.stamp}</b>
                <SeaValue value={c.rateText} testid="sea-rate" />
              </p>
              {date && (
                <span className="sc-mark" aria-hidden="true">
                  ICN
                  <br />
                  {date}
                </span>
              )}
              <dl className="sc-rows">
                <div>
                  <dt>{SEA_COPY.tenK}</dt>
                  <dd>
                    <SeaValue value={c.tenKValue}>{c.tenKUnit}</SeaValue>
                  </dd>
                </div>
                <div>
                  <dt>{SEA_COPY.price}</dt>
                  <dd>
                    <SeaValue value={c.price} />
                  </dd>
                </div>
                <div>
                  <dt>{SEA_COPY.compare}</dt>
                  <dd>
                    <SeaValue value={c.band} />
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        );
      })}
    </div>
  );
}
