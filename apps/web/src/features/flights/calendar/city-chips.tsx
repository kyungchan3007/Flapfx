"use client";

// 도시 칩 한 줄 + 더보기 판 (작업 0437 · 시안 B) — 그리기만 · 나누기 · 열고 닫기는 use-city-chips
//   판은 줄 아래에 겹쳐 떠 아래 내용을 밀지 않음 · 숨은 재기 줄(af-measure)은 낭독기 · 초점에서 빠짐
import { Flag } from "@hav/ui/data/flag";
import { AIRPORT_FLAG } from "./airfare-view";
import { useCityChips } from "./use-city-chips";

export type CityChip = { airport: string; city: string };

export function CityChips({ cities, airports, names, selected, onChoose }: { cities: CityChip[]; airports: string[]; names: Record<string, string>; selected: string; onChoose: (airport: string) => void }) {
  const { rootRef, measureRef, moreRef, ...c } = useCityChips(airports, selected, onChoose);
  const chip = (testid: string, airport: string, choose: (a: string) => void) => (
    <button key={airport} type="button" data-testid={testid} data-airport={airport} aria-pressed={airport === selected} onClick={() => choose(airport)}>
      <span data-testid="airfare-chip-flag" className="fl">
        <Flag country={AIRPORT_FLAG[airport] ?? null} label="" className="h-full w-full" />
      </span>
      {names[airport]}
    </button>
  );
  const group = (title: string, list: string[]) =>
    list.length > 0 && (
      <div role="group" aria-label={title} className="af-group">
        <p aria-hidden="true">{title}</p>
        {list.map((a) => chip("airfare-pane-chip", a, c.chooseInPanel))}
      </div>
    );
  return (
    <div ref={rootRef} className="af-cities" role="group" aria-label="도시 고르기" onKeyDown={c.onKey} onBlur={(e) => c.onBlur(e.relatedTarget)}>
      <div className="af-chips af-row-chips">{c.row.map((a) => chip("airfare-chip", a, c.choose))}</div>
      {c.count > 0 && (
        <>
          <button ref={moreRef} type="button" data-testid="airfare-more" className="af-more" aria-expanded={c.open} aria-controls={c.panelId} aria-label={c.name} onClick={c.toggle}>
            {/* 화살표는 장식 — 낭독에서 숨김 (작업 0471) · 한 덩어리로 감싸 단추 안 간격은 그대로 */}
            <span>
              {c.words}
              <span aria-hidden="true">{c.arrow}</span>
            </span>
          </button>
          <div id={c.panelId} data-testid="airfare-pane" className="af-chips af-panel" hidden={!c.open}>
            {group("다른 도시", c.other)}
            {group("동남아", c.sea)}
          </div>
        </>
      )}
      <div ref={measureRef} className="af-chips af-measure" aria-hidden="true">
        {cities.map((x) => (
          <span key={x.airport} data-chip="" className="af-chip-m">
            <span className="fl" />
            {x.city}
          </span>
        ))}
        <span data-more="" className="af-more">
          {c.widest}
        </span>
      </div>
    </div>
  );
}
