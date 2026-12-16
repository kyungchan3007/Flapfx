// 지표 카드 하나 — 이름 · 큰 숫자 · 한 줄(또는 범례) · 그래프 · 고른 달 말풍선 (작업 0536)
import type { CSSProperties } from "react";
import { FxBarChart } from "./fx-bar-chart";
import { FxBarRows } from "./fx-bar-rows";
import type { DriverCard } from "./fx-drivers-view";
import { FxLineChart } from "./fx-line-chart";
import type { useFxDrivers } from "./use-fx-drivers";

type Props = { card: DriverCard; months: string[]; axis: [string, string]; pick: ReturnType<typeof useFxDrivers> };

export function FxDriverCard({ card, months, axis, pick }: Props) {
  const tip = pick.index === null ? null : (card.tips[pick.index] ?? null);
  // 막대 카드는 칸 수와 가로축 끝이 자기 것 (발표 전 달 칸 없음)
  const slots = card.plot.kind === "bar" ? card.plot.bars.length : null;
  const [from, to] = card.plot.kind === "bar" ? card.plot.axis : axis;
  const endX = card.plot.kind === "bar" && card.plot.cap ? card.plot.cap.x : null;
  const list = card.plot.kind === "bar" ? card.plot.list : null;
  // 막대 카드는 폭 592 미만에서 세로 막대 칸을 통째로 숨김(탭 · 낭독에서도 빠짐) · 가로 막대와 그래프 이름만 남김
  const wide = list ? "max-[592px]:hidden" : "";
  return (
    <div data-testid="fx-card" data-card={card.id} className="fxd-card">
      <h3 className="fxd-name">{card.title}</h3>
      <p className="fxd-value">
        <span data-testid="fx-value">{card.value ?? "–"}</span>
        <small>{card.unit}</small>
      </p>
      <p className="fxd-fact">
        {card.legend
          ? card.legend.map((text, i) => (
              <span key={text} className="fxd-key" data-country={i === 0 ? "kr" : "us"}>
                {text}
              </span>
            ))
          : card.fact}
      </p>
      <div data-testid="fx-chart" role="group" aria-label={card.label} tabIndex={0} onKeyDown={pick.key} onBlur={pick.close} className={`fxd-chart ${wide}`}>
        <div data-testid="fx-plot" className="fxd-plot" onPointerMove={(e) => pick.point(e, slots)} onPointerDown={(e) => pick.point(e, slots)} onPointerLeave={pick.leave}>
          {card.plot.kind === "line" ? <FxLineChart plot={card.plot} tip={tip} /> : <FxBarChart plot={card.plot} months={months} selected={tip ? pick.index : null} />}
          {card.missing && (
            <span data-testid="fx-missing" className="fxd-missing" data-kind={card.plot.kind}>
              자료를 받지 못했습니다
            </span>
          )}
          {tip && (
            <>
              <span aria-hidden="true" className="fxd-cross" style={{ left: `${tip.x}%` }} />
              <div data-testid="fx-tip" className="fxd-tip" data-side={tip.side} style={{ "--x": `${tip.x}%` } as CSSProperties}>
                <b>{tip.title}</b>
                {tip.rows.map((row) => (
                  <span key={row.text} className={row.country ? "fxd-key" : undefined} data-country={row.country}>
                    {row.text}
                  </span>
                ))}
                {tip.rate && <span className="fxd-rate">{tip.rate}</span>}
              </div>
            </>
          )}
        </div>
        <div className="fxd-axis" aria-hidden="true">
          <span>{from}</span>
          {endX === null ? (
            <span>{to}</span>
          ) : (
            <span data-testid="fx-axis-end" className="fxd-axis-under" style={{ left: `${endX}%` }}>
              {to}
            </span>
          )}
        </div>
      </div>
      {list && (
        <>
          <p data-testid="fx-rows-name" className="sr-only min-[592px]:hidden">
            {card.label}
          </p>
          <FxBarRows list={list} />
        </>
      )}
    </div>
  );
}
