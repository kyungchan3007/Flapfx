"use client";

// 칩 아래 숫자 칸 (작업 0393) — 공통 숫자 칸(shared/facts)에 값을 넘겨 그림 · 값은 deck.facts(맨 앞 도시를 따라가고 · 고르면 고른 곳)
import type { DestinationHit } from "@/shared/trip/destination-search";
import type { ReactNode } from "react";
import type { Facts } from "@/shared/facts/facts";
import { FactsCard, type FactsExtra } from "@/shared/facts/facts-card";
import { useHeroDeckValue } from "./use-hero-deck-context";

export type PickFactsOptions = { /** testid 접두사 */ prefix?: string; /** 칸 전체 알림 */ live?: boolean; /** 고르기 전에도 "고른 곳" 배지 */ alwaysMine?: boolean; /** 고른 곳마다 달라지는 것(작업 0437) */ detail?: (hit: DestinationHit, facts: Facts) => PickDetail; /** 빈 값 표시 */ none?: ReactNode };
export type PickDetail = { basis: string; extra: FactsExtra; note: string | null; /** 고시 기준 한 줄(작업 0592) · 없으면 null */ notice?: string | null; /** 아래 링크 글 · 기본 글이면 null */ linkText: string | null };

export function HeroPickFacts({ prefix, live, alwaysMine = false, detail, none }: PickFactsOptions) {
  const { facts, link, mine, shown } = useHeroDeckValue();
  if (!facts) return null;
  const { linkText = null, ...more } = (shown && detail?.(shown, facts)) || {};
  return <FactsCard id="hero" prefix={prefix} live={live} facts={facts} label="고른 곳 숫자" mine={alwaysMine || mine} link={link ? { href: link.href, text: linkText ? `${link.name} ${linkText}` : `${link.name} 물가 · 환율 자세히 보기 ›` } : null} className="hp-facts-place" none={none} {...more} />;
}
