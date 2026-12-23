"use client";

// 여행 타이밍 "항공권 출발일 달력" — 창밖 12달 아래 새 구역 (작업 0234 · 시안 .tmp/motion-pages/m-airfare.src.js)
//   인천 출발 1주 왕복의 출발일별 최저가 · 도시 칩 → 탑승권(글자판 가격) → 머리 문장 → 날짜 띠(‹ › · 밀기) → 요일별 평균 막대 → 요약 두 항목 → 받은 날 한 줄
//   글 · 칸 · 속성은 React · 움직임은 lib/airfare-motion.ts (고른 날 표시 · 비행기 · 띠 흘러가기 · 글자판 굴러가기)
//   받지 못한 도시는 칩을 뺌 · 자료가 하나도 없으면 "아직 받지 못했습니다" (숫자를 지어내지 않음 · AGENTS.md 7)
import type { AirfareCalendar } from "@hav/shared/airfare";
import { formatDay, receivedNote } from "@/shared/airfare/airfare";
import { AirfareDays } from "./airfare-days";
import { AirfareFacts } from "./airfare-facts";
import { CityChips } from "./city-chips";
import { PLANE } from "./plane-icon";
import { WeekBars } from "./week-bars";
import { useAirfareCalendar, type AirfareItem } from "./use-airfare-calendar";
import { calendarItems, chipProps, dotDay, won } from "./airfare-view";
import "./airfare-calendar.css";

export function AirfareCalendarSection({ calendar }: { calendar: AirfareCalendar | null }) {
  const cities: AirfareItem[] = calendarItems(calendar);
  return (
    <section data-testid="airfare-section" aria-labelledby="airfare-title" className="af bg-surface px-4 text-fg sm:px-8">
      <div className="mx-auto max-w-page">
        <p className="af-eyebrow">항공권 출발일 달력</p>
        <h2 id="airfare-title" className="af-title">언제 떠나면 쌀까</h2>
        {cities.length === 0 || !calendar?.fetchedOn ? (
          <p data-testid="airfare-empty" className="af-lede">아직 받지 못했습니다 — 항공권 가격을 받으면 이 자리에 출발일별 최저가가 표시됩니다.</p>
        ) : (
          <Calendar items={cities} fetchedOn={calendar.fetchedOn} />
        )}
      </div>
    </section>
  );
}

function Calendar({ items, fetchedOn }: { items: AirfareItem[]; fetchedOn: string }) {
  const state = useAirfareCalendar(items);
  const { airport, item, sel, grown, rootRef, chooseCity } = state;
  const { city, view } = item;
  const picked = view.cells[sel] ?? view.cells[view.bestIndex];
  const isBest = picked.best;
  return (
    <div ref={rootRef}>
      <p data-testid="airfare-lede" className="af-lede">인천 출발 · 1주 왕복 최저가</p>
      <CityChips {...chipProps(items)} selected={airport} onChoose={chooseCity} />
      <div className="af-card">
        <div data-testid="airfare-pass" className="af-pass">
          <div className="main">
            <span data-testid="airfare-tag" className="tag whitespace-nowrap">{isBest ? "가장 저렴한 출발" : "고른 출발"}</span>
            <div className="route">
              <span className="code">ICN<small>인천</small></span>
              <span className="fly" aria-hidden="true">{PLANE}</span>
              <span data-testid="airfare-to" className="code">{city.airport}<small>{city.city}</small></span>
            </div>
            <div className="dates">
              <span>출발</span>
              <span>귀국</span>
              <b data-testid="airfare-dep">{dotDay(picked.day.depart)}</b>
              <b data-testid="airfare-ret">{dotDay(picked.day.return)}</b>
            </div>
          </div>
          <div className="stub">
            <span className="lab">1주 왕복</span>
            <div data-testid="airfare-board" className="af-board" aria-hidden="true" data-final={picked.day.price} />
            <span data-testid="airfare-price-sr" className="sr-only" aria-live="polite">{`${won(picked.day.price)} · ${formatDay(picked.day.depart)} 출발 1주 왕복`}</span>
          </div>
        </div>
        <div data-phone-fold="" className="af-top">
          <AirfareDays calendar={state} />
        </div>
        <div className="af-side">
          <h3>요일별 평균</h3>
          <WeekBars bars={view.weekBars} grown={grown} testId="airfare-week-row" />
        </div>
        <AirfareFacts facts={view.facts} fold />
        <p data-testid="airfare-note" className="af-note">{receivedNote(city.fetchedOn || fetchedOn)}</p>
      </div>
    </div>
  );
}
