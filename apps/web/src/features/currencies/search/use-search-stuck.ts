"use client";

// 검색창 고정 상태 (작업 0494) — 메뉴 띠 바로 아래에 붙었는지(붙은 동안만 바탕 · 아래 선 · 그림자) · 붙은 검색창 아래 결과 목록의 최대 높이
//   붙는 것 자체는 CSS(position: sticky · top = --hav-nav-h) · 자리는 그대로라 아래가 튀지 않음 · 붙음 여부만 스크롤을 들어 앎
import { type RefObject, useEffect, useState } from "react";
import { listMaxHeight } from "./search-view";

/** 붙은 칸 ref 를 달면 스크롤 · 크기 변화마다 붙었는지 읽음 */
export function useSearchStuck(bar: RefObject<HTMLElement | null>): boolean {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const read = () => {
      const top = Number.parseFloat(getComputedStyle(el).top) || 0;
      setStuck(window.scrollY > 0 && el.getBoundingClientRect().top <= top + 0.5);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [bar]);
  return stuck;
}

/** 목록이 열려 있는 동안 화면 · 자판 · 아래 환율 띠에 맞춘 최대 높이(px) — 못 읽으면 undefined(기본 max-h-80) */
export function useListMax(list: RefObject<HTMLElement | null>, active: boolean): number | undefined {
  const [max, setMax] = useState<number | undefined>(undefined);
  useEffect(() => {
    if (!active) return;
    const read = () => {
      const el = list.current;
      if (!el) return;
      const vv = window.visualViewport;
      const ticker = document.querySelector('[data-testid="rate-ticker"][data-variant="fixed"]');
      setMax(listMaxHeight({ listTop: el.getBoundingClientRect().top, visibleBottom: (vv?.offsetTop ?? 0) + (vv?.height ?? window.innerHeight), tickerTop: ticker ? ticker.getBoundingClientRect().top : null }));
    };
    const raf = requestAnimationFrame(read);
    window.addEventListener("resize", read);
    window.addEventListener("scroll", read, { passive: true });
    window.visualViewport?.addEventListener("resize", read);
    window.visualViewport?.addEventListener("scroll", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", read);
      window.removeEventListener("scroll", read);
      window.visualViewport?.removeEventListener("resize", read);
      window.visualViewport?.removeEventListener("scroll", read);
    };
  }, [list, active]);
  return active ? max : undefined;
}
