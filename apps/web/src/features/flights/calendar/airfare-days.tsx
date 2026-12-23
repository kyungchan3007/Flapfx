// 고른 날 머리 · 가장 저렴한 날 · 날짜 띠 · 범례 (작업 0234 → 0642 에 떼어 냄) — 본문 달력과 휴대폰 "출발일별 가격" 시트가 함께 씀 · 그리기만
import { LEGEND, dayClass, headParts, headSmall, legendSamples, manWon, subline, sublineShort, topDays } from "./airfare-view";
import { NoBreak } from "./no-break";
import { PLANE } from "./plane-icon";
import type { useAirfareCalendar } from "./use-airfare-calendar";

export function AirfareDays({ calendar: { item, sel, range, chooseDay, jumpDay, page } }: { calendar: ReturnType<typeof useAirfareCalendar> }) {
  const { city, view } = item;
  const [headStart, headDate, headEnd] = headParts(view.head);
  const days = city.days;
  const top = topDays(days);
  const samples = legendSamples(days);
  return (
    <>
      <p data-testid="airfare-head" className="af-head af-w">
        {headStart}
        <em>{headDate}</em>
        {headEnd}
      </p>
      <p data-testid="airfare-head-m" className="af-head af-m">
        <small>{headSmall(city.city)}</small>
        <em>{headDate}</em>
      </p>
      <div className="af-stage">
        <div className="af-bar">
          <span data-testid="airfare-range" className="af-range af-w">{range.text}</span>
          <span data-testid="airfare-range-m" className="af-range af-m">{range.short}</span>
          <span className="af-nav">
            <button type="button" data-testid="airfare-prev" aria-label="앞 날짜 보기" disabled={range.atStart} onClick={() => page(-1)}>‹</button>
            <button type="button" data-testid="airfare-next" aria-label="뒤 날짜 보기" disabled={range.atEnd} onClick={() => page(1)}>›</button>
          </span>
        </div>
        <div data-testid="airfare-top" className="af-cheap" role="group" aria-label="가장 저렴한 날">
          {top.length > 0 && (
            <>
              <p className="af-cheap-title">
                가장 저렴한 날 {top.length}일 <span>· 앞으로 {days.length}일 중</span>
              </p>
              <div className="af-cheap-row">
                {top.map((d) => (
                  <button key={d.depart} type="button" data-testid="airfare-top-chip" data-depart={d.depart} data-rank={d.rank} aria-label={d.name} aria-pressed={d.index === sel} onClick={() => jumpDay(d.index)}>
                    <small>{d.rank}</small>{" "}
                    {d.date}{" "}
                    <b>{d.price}</b>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="af-strip">
          <div data-testid="airfare-scroll" className="af-scroll">
            <div className="af-track" role="group" aria-label="출발일별 왕복 최저가">
              <span data-testid="airfare-sel" className="af-sel" aria-hidden="true" />
              {view.cells.map((c) => (
                <button
                  key={c.index}
                  type="button"
                  data-testid="airfare-day"
                  data-depart={c.day.depart}
                  data-price={c.day.price}
                  data-tier={c.tier}
                  data-best={c.best ? "true" : undefined}
                  aria-pressed={c.index === sel}
                  aria-label={c.label}
                  className={dayClass(c)}
                  onClick={() => chooseDay(c.index)}
                >
                  <span data-testid="airfare-day-wd" className="wd">{c.weekday}</span>{" "}
                  <span data-testid="airfare-day-dt" className="dt" data-mo={c.month ?? undefined}>{c.dateNumber}</span>{" "}
                  <span data-testid="airfare-day-pr" className="pr">{manWon(c.day.price)}</span>
                  <span className="bar" aria-hidden="true"><i style={{ width: `${c.bar}%` }} /></span>
                </button>
              ))}
            </div>
          </div>
          <span data-testid="airfare-plane" className="af-plane" aria-hidden="true">{PLANE}</span>
        </div>
        <div data-testid="airfare-legend" className="af-legend">
          <ul>
            {LEGEND.map((l) => (
              <li key={l.kind}>
                <span data-testid="airfare-sample" data-kind={l.kind} className="af-sample" aria-hidden="true">
                  {samples[l.kind]}
                </span>
                <span className="af-w">{l.name}</span>
                <span className="af-m">{l.short}</span>
              </li>
            ))}
          </ul>
          <p className="af-w">가격은 만 원 단위 · 날짜를 누르면 탑승권이 바뀝니다</p>
        </div>
        <p data-testid="airfare-sub" className="af-sub af-w"><NoBreak text={subline(view, sel)} /></p>
        <p data-testid="airfare-sub-m" className="af-sub af-m">{sublineShort(view, sel)}</p>
      </div>
    </>
  );
}
