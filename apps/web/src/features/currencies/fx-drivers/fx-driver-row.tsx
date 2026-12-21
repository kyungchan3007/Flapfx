"use client";

// 휴대폰(640 미만) 지표 한 줄 (작업 0629 · 시안 승인) — 왼쪽 이름 · 설명 / 오른쪽 작은 그래프 · 값 · 꺾쇠 · 줄 전체가 버튼 · 누르면 그 카드의 원래 그래프가 시트로
//   열은 목록(.fxd-list)이 정하고 줄은 subgrid 라 네 줄의 그래프 · 값이 세로로 같은 자리 · 380 미만은 작은 그래프 숨김 · 340 미만은 설명이 아랫줄 전체 폭 (폭 숫자는 여기 max-[..]: 만)
//   받지 못한 지표도 같은 줄(값은 "–") · 작은 그래프는 꾸밈 그림(화면 읽기는 글만)
import { DetailSheet } from "@/shared/sheet/detail-sheet";
import { useChipSheet } from "@/shared/sheet/use-chip-sheet";
import type { DriverCard } from "./fx-drivers-view";
import { driverFact, sparkBars } from "./fx-row-view";
import { FxSheetBody } from "./fx-sheet-body";

export function FxDriverRow({ card, months, axis }: { card: DriverCard; months: string[]; axis: [string, string] }) {
  const sheet = useChipSheet();
  const { btnRef, open, show } = sheet;
  const plot = card.plot;
  return (
    <li>
      <button type="button" ref={btnRef} data-testid="fx-open" data-card={card.id} aria-haspopup="dialog" aria-expanded={open} onClick={show} className="press-fade fxd-row-btn">
        <span className="col-start-1 row-start-1 self-end text-[0.9375rem] font-bold whitespace-nowrap text-fg">{card.title}</span>{" "}
        <span className="col-start-1 row-start-2 self-start text-[0.8125rem] whitespace-nowrap text-fg-2 max-[340px]:col-span-full">{driverFact(card)}</span>{" "}
        <svg aria-hidden data-testid="fx-spark" viewBox="0 0 100 100" preserveAspectRatio="none" className="col-start-2 row-span-2 row-start-1 h-7 w-[52px] self-center overflow-visible max-[380px]:hidden">
          {plot.kind === "line"
            ? plot.lines.map((l) => l.path && <path key={l.country} d={l.path} className="fxd-line" data-country={l.country} />)
            : sparkBars(plot).map((b) => <rect key={b.x} x={b.x + (100 / plot.bars.length - b.width) / 2} y={b.y} width={b.width} height={b.height} className="fxd-spark-bar" data-negative={b.negative || undefined} />)}
        </svg>{" "}
        <span className="col-start-3 row-span-2 row-start-1 self-center text-right whitespace-nowrap max-[380px]:col-start-2 max-[340px]:row-span-1 max-[340px]:self-end">
          <b className="text-[1.25rem] font-bold tracking-[-0.02em] tabular-nums max-[340px]:text-[1.0625rem]">{card.value ?? "–"}</b>
          <small className="ml-0.5 text-[0.8125rem] font-semibold text-fg-2">{card.unit}</small>
        </span>
        <svg aria-hidden viewBox="0 0 8 14" className="col-start-4 row-span-2 row-start-1 h-3.5 w-2 self-center text-fg-2 max-[380px]:col-start-3 max-[340px]:row-span-1 max-[340px]:mb-1 max-[340px]:self-end">
          <path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <DetailSheet sheet={sheet} id="fx-sheet" title={card.title}>
        <FxSheetBody card={card} months={months} axis={axis} />
      </DetailSheet>
    </li>
  );
}
