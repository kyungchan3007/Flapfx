// 12월 동남아 엽서 장 (작업 0436 · 시안 C) — 왼쪽은 기본 hero 와 같은 틀 · 입력칸 · 칩 · 숫자 칸(재사용) · 오른쪽(휴대폰은 아래) 엽서 묶음
import type { AirfareCalendar } from "@hav/shared/airfare";
import { kstDate } from "@hav/shared/kst";
import type { PriceLevels } from "@hav/shared/prices";
import type { RateRow, SignalRow } from "../common/destinations";
import "../hero/hero.css";
import "./sea.css";
import { SeaAnnounce } from "./sea-announce";
import { SeaAsk } from "./sea-ask";
import { SEA_COPY } from "./sea-copy";
import { SeaDeckProvider } from "./sea-deck-provider";
import { SeaPostcards } from "./sea-postcards";
import { seaCards, seaFares, seaNotices, stampDate } from "./sea-view";

type Props = { rates?: RateRow[]; signals?: SignalRow[]; levels?: PriceLevels | null; windowDays?: number; pageCodes?: readonly string[]; date?: string | null; calendar?: AirfareCalendar | null };

export function SeaCardHero({ rates = [], signals = [], levels = null, windowDays = 90, pageCodes = [], date = null, calendar = null }: Props) {
  const cards = seaCards(rates, signals, levels, windowDays);
  // "오늘 이후" 는 빌드한 날 기준(정적 페이지 · 매일 빌드)
  const fares = seaFares(calendar, kstDate());
  return (
    <section data-testid="sea-card" data-surface="dark" aria-labelledby="sea-card-title" className="hp-hero sc-hero bg-surface text-fg">
      <SeaDeckProvider data={{ rates, signals, levels, windowDays, month: SEA_COPY.month, pageCodes }}>
        <div className="hp-inner">
          <div className="hp-copy">
            <h2 id="sea-card-title" className="hp-h1 hp-rise" data-i="0">
              <span className="text-sun">{SEA_COPY.month}</span>
              {SEA_COPY.titleRest}
            </h2>
            <p className="hp-one hp-rise" data-i="1">
              <span>{SEA_COPY.lede}</span>
              <span className="hp-src">{SEA_COPY.source}</span>
            </p>
            <SeaAsk fares={fares} notices={seaNotices(cards)} />
            <SeaAnnounce data={{ rates, signals, levels, windowDays, fares }} />
          </div>
          <SeaPostcards cards={cards} date={stampDate(date)} />
        </div>
      </SeaDeckProvider>
    </section>
  );
}
