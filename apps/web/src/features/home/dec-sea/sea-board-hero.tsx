// 12월 동남아 안내판 장 (작업 0436 · 시안 A) — 왼쪽 글 · 단추 / 오른쪽 안내판 (휴대폰: 글 → 안내판 → 단추)
import type { PriceLevels } from "@hav/shared/prices";
import type { RateRow, SignalRow } from "../common/destinations";
import "./sea-board.css";
import { SeaBoard } from "./sea-board";
import { SEA_COPY } from "./sea-copy";
import { SeaCtas } from "./sea-ctas";
import { boardNote, seaRows, stampDate } from "./sea-view";

type Props = { rates?: RateRow[]; signals?: SignalRow[]; levels?: PriceLevels | null; windowDays?: number; date?: string | null };

export function SeaBoardHero({ rates = [], signals = [], levels = null, windowDays = 90, date = null }: Props) {
  return (
    <section data-testid="sea-board" data-surface="dark" aria-labelledby="sea-board-title" className="sb bg-surface text-fg">
      <div className="sb-in">
        <div className="sb-intro">
          <span className="sb-tag">{SEA_COPY.boardTag}</span>
          <h2 id="sea-board-title" className="sb-h">
            {SEA_COPY.boardTitle[0]}
            <br />
            <em>{SEA_COPY.boardTitle[1]}</em>
          </h2>
          <p className="sb-sub">
            <span>{SEA_COPY.boardSub}</span>
            <span className="sb-src">{SEA_COPY.source}</span>
          </p>
        </div>
        <SeaBoard rows={seaRows(rates, signals, levels, windowDays)} date={stampDate(date)} note={boardNote()} />
        <SeaCtas />
      </div>
    </section>
  );
}
