"use client";

// 요금 판 "N월 출발 실제 항공료" 그리기 (작업 0493) — 값은 fare-rank-view.ts 가 계산해 넘김 · 이 파일은 그리기만 · 자료가 없으면 부르는 쪽이 그리지 않음
// 모션: 화면에 들어올 때 한 번 줄이 70ms 간격으로 떠오름 · 막대 자람 · 가격 카운트업 · 움직임 줄이기 · 서버 첫 그림 · 자바스크립트 없음 = 최종 모양
// /flights 링크는 미리 받지 않음(prefetch=false) — 기존 year-link 와 같은 이유(홈 사진 요청 0)
import Link from "next/link";
import type { FareRank } from "./fare-rank-view";
import "./fare-rank.css";
import { useFarePhase, usePriceCount } from "./use-fare-motion";

function PriceText({ price, text, index }: { price: number; text: string; index: number }) {
  const { ref, text: shown } = usePriceCount(price, text, index);
  return (
    <span ref={ref} data-testid="fare-rank-price" data-final={text} className="fr-price">
      {shown}
    </span>
  );
}

export function FareRankPlate({ rank, inSheet = false }: { rank: FareRank; /** 시트 안 — 본문 판과 id 가 겹치지 않게 (작업 0642) */ inSheet?: boolean }) {
  const { ref, phase } = useFarePhase();
  const title = `${rank.month}월 출발 실제 항공료`;
  return (
    <section data-testid="fare-rank" aria-labelledby={inSheet ? undefined : "fare-rank-title"} aria-label={inSheet ? title : undefined} data-phase={phase} className="fr">
      <i aria-hidden data-testid="fare-rank-line" className="fr-line" />
      <div className="fr-head">
        <div>
          <h3 id={inSheet ? undefined : "fare-rank-title"} data-testid="fare-rank-title" className="fr-title">{title}</h3>
          <p data-testid="fare-rank-sub" className="fr-sub">인천국제공항 출발 · 왕복 최저가</p>
        </div>
        {rank.baseDate && (
          <p data-testid="fare-rank-chip" className="fr-chip">
            <i aria-hidden className="fr-dot" />
            {rank.baseDate} 기준
          </p>
        )}
      </div>
      <ol ref={ref} data-testid="fare-rank-list" aria-label={`${title} 도시별 순위`} className="fr-list">
        {rank.rows.map((r, i) => (
          <li key={r.city} data-testid="fare-rank-row" data-rank={r.rank} style={{ "--i": i } as React.CSSProperties} className="fr-row">
            <span data-testid="fare-rank-no" className="fr-no">{r.rank}</span>
            <span data-testid="fare-rank-city" className="fr-city">
              {r.city}
              {r.lowest && <b data-testid="fare-rank-low" className="fr-low">최저</b>}
            </span>
            <span data-testid="fare-rank-track" className="fr-track">
              <i data-testid="fare-rank-bar" className="fr-bar" style={{ width: `${r.barPct}%` }} />
            </span>
            <PriceText price={r.price} text={r.priceText} index={i} />
          </li>
        ))}
      </ol>
      <div className="fr-more">
        <Link data-testid="fare-rank-link" href="/flights" prefetch={false} className="press-fade tap-44 inline-flex items-center gap-1.5 border-b-2 border-cheap pb-0.5 font-bold text-cheap hover:text-fg">
          도시 {rank.cityCount}곳 요금 모두 보기 ›
        </Link>
      </div>
    </section>
  );
}
