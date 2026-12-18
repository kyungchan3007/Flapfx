// 오늘 숫자 칸 (작업 0393 · 0396 · 글래스) — 그리기만 · 첫 페이지와 나라 물가 머리가 같이 씀 · 값은 facts.ts · 받지 못한 값은 "-" · 칸 높이는 늘 같음
//   id="country": 환율 안내(fxNote)가 있는 나라는 환율 · 1만원이면 · 90일을 그리지 않고("-" 로 남기지 않음) 물가만 크게 + 안내 한 줄 · 첫 페이지(id="hero")는 높이가 변하지 않게 늘 같은 칸
import type { ReactNode } from "react";
import "./facts.css";
import type { Facts } from "./facts";

const NONE = "-";

/** 윗줄에 더하는 넷째 칸 (작업 0437) — value 가 null 이면 빈 값 표시 · spoken 은 낭독기에 한 묶음으로 읽히는 말 */
export type FactsExtra = { name: string; value: string | null; sub: string | null; spoken: string };

export type FactsCardProps = {
  /** 쓰는 화면 — 시험용 이름표(testid) 접두사 · "country" 는 환율 안내가 있으면 물가만 그림 */
  id: "hero" | "country";
  /** testid 접두사를 바꿀 때 (작업 0436 · 같은 화면에 칸이 둘) — 없으면 id */
  prefix?: string;
  /** 값이 바뀌면 칸 전체를 읽어 줄지 — 따로 알림 한 줄을 두는 화면은 false */
  live?: boolean;
  facts: Facts;
  /** 칸 이름(스크린리더) */
  label?: string;
  /** 고른 곳 이름표를 보임(첫 페이지) */
  mine?: boolean;
  /** 아래 링크(첫 페이지) — 없으면 줄 자리만 둠 */
  link?: { href: string; text: string } | null;
  /** 칸에 더하는 class — 놓는 자리 */
  className?: string;
  /** 머리 오른쪽 작은 글 */
  basis?: string;
  extra?: FactsExtra | null;
  /** 없는 값 안내 한 줄 — 환율이 없으면 90일 막대 자리 · 있으면 설명 줄 자리 (칸 높이는 같음) */
  note?: string | null;
  /** 고시 기준 한 줄 (작업 0592) — 넘기면 글이 없어도 줄 자리를 둠(높이 고정) · 안 넘기면 줄 없음 */
  notice?: string | null;
  /** 빈 값 표시 */
  none?: ReactNode;
};

export function FactsCard({ id, prefix, live = true, facts, label = "오늘 숫자", mine = false, link = null, className = "", basis = "오늘 기준", extra = null, note = null, notice, none = NONE }: FactsCardProps) {
  const priceOnly = id === "country" && facts.fxNote !== null;
  const t = (k: string) => `${prefix ?? id}-${k}`;
  return (
    <section data-testid={t("facts")} className={`facts ${className}`.trim()} aria-live={live ? "polite" : undefined} aria-label={label}>
      <div className="facts-hd">
        <span data-testid={t("facts-title")} className="facts-title">
          {facts.title}
        </span>
        <small data-testid={t("facts-base")}>{basis}</small>
        {mine && (
          <span data-testid={t("facts-mine")} className="facts-tag">
            고른 곳
          </span>
        )}
      </div>
      {priceOnly ? (
        <div className="facts-one">
          <small>물가</small>
          <b data-testid={t("fact-price")} className="facts-y">
            {facts.priceText ?? none}
          </b>
          <p data-testid={t("facts-note")}>{facts.fxNote}</p>
        </div>
      ) : (
        <>
          <div data-four={extra ? "" : undefined} className="facts-st">
            <div>
              <small>오늘 환율</small>
              <b data-testid={t("fact-rate")}>
                {facts.rateText ?? none}
                {facts.rateText && facts.perText && (
                  <>
                    {" "}
                    <i>/ {facts.perText}</i>
                  </>
                )}
              </b>
            </div>
            <div>
              <small>1만원이면</small>
              <b data-testid={t("fact-tenk")}>
                {facts.tenKValue ?? none}
                {facts.tenKValue && facts.tenKUnit && <i>{facts.tenKUnit}</i>}
              </b>
            </div>
            <div>
              <small>물가</small>
              <b data-testid={t("fact-price")} className="facts-y">
                {facts.priceText ?? none}
              </b>
            </div>
            {extra && (
              <div data-testid={t("fact-fare")}>
                <span aria-hidden="true">
                  <small>{extra.name}</small>
                  <b>
                    {extra.value ?? none}
                    {extra.value && extra.sub && <i>{extra.sub}</i>}
                  </b>
                </span>
                <span className="sr-only">{extra.spoken}</span>
              </div>
            )}
          </div>
          {note && !facts.rateText ? (
            <div className="facts-rng">
              <p data-testid={t("facts-note")} className="facts-miss">
                {note}
              </p>
            </div>
          ) : (
          <div className="facts-rng">
            <div className="facts-t">
              <span>90일 중간 {facts.medianText ?? none}</span>
              <span>오늘 {facts.rateText ?? none}</span>
            </div>
            <div data-testid={t("fact-bar")} role="img" aria-label={facts.position === null ? "90일 위치를 받지 못했습니다" : `오늘 환율은 최근 90일 중 ${facts.position}%의 날보다 낮습니다`} className="facts-bar">
              {facts.position !== null && <i style={{ left: `${facts.position}%` }} />}
            </div>
          </div>
          )}
          <div className="facts-ft">
            {note ? (
              facts.rateText ? (
                <span data-testid={t("facts-note")} className="facts-miss">
                  {note}
                </span>
              ) : (
                <span />
              )
            ) : (
              <span data-testid={t("fact-position")} className="whitespace-nowrap">{facts.positionText ?? none}</span>
            )}
            {notice !== undefined && (
              <p data-testid={t("facts-notice")} className="facts-notice">
                {notice}
              </p>
            )}
            {id === "hero" && (
              <div>
                {link && (
                  <a data-testid={t("fact-link")} href={link.href} className="press-fade tap-44">
                    {link.text}
                  </a>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
