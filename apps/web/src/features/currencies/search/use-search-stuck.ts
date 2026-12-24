"use client";

// 검색창 고정 상태 (작업 0494) — 메뉴 띠 바로 아래에 붙었는지(붙은 동안만 바탕 · 아래 선 · 그림자) · 붙은 검색창 아래 결과 목록의 최대 높이
//   붙는 것 자체는 CSS(position: sticky · top = --hav-nav-h) · 자리는 그대로라 아래가 튀지 않음 · 붙음 여부만 스크롤을 들어 앎
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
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

/** 목록이 열려 있는 동안 화면 · 자판 · 아래 환율 띠에 맞춘 최대 높이(px)를 목록 요소에 바로 씀
 *  (열린 그 그림 전에 정해져 첫 그림부터 띠와 겹치지 않음 · 상태를 거치지 않아 다시 그리지 않음) · 닫히면 지움(기본 max-h-80) */
export function useListMax(active: boolean) {
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    if (!active) {
      el.style.maxHeight = "";
      return;
    }
    const read = () => {
      const vv = window.visualViewport;
      const ticker = document.querySelector('[data-testid="rate-ticker"][data-variant="fixed"]');
      // 띠의 지금 top 이 아니라 "화면 높이 - 띠 높이" (작업 0628) — 띠가 숨거나 움직이는 중에도 목록 높이가 그대로
      // 휴대폰은 띠 대신 탭 바(작업 0641) — 줄어들어도(transform) 그대로인 offsetTop 을 씀 · 안 보이는 것은 높이 0
      const tabs = document.querySelector('[data-testid="tab-bar"]');
      let tickerTop: number | null = null;
      if (tabs instanceof HTMLElement && tabs.offsetHeight > 0) tickerTop = tabs.offsetTop;
      else if (ticker instanceof HTMLElement && ticker.offsetHeight > 0) tickerTop = window.innerHeight - ticker.offsetHeight;
      const visibleBottom = (vv?.offsetTop ?? 0) + (vv?.height ?? window.innerHeight);
      el.style.maxHeight = `${listMaxHeight({ listTop: el.getBoundingClientRect().top, visibleBottom, tickerTop })}px`;
    };
    read();
    window.addEventListener("resize", read);
    window.addEventListener("scroll", read, { passive: true });
    window.visualViewport?.addEventListener("resize", read);
    window.visualViewport?.addEventListener("scroll", read);
    return () => {
      window.removeEventListener("resize", read);
      window.removeEventListener("scroll", read);
      window.visualViewport?.removeEventListener("resize", read);
      window.visualViewport?.removeEventListener("scroll", read);
    };
  }, [active]);
  return list;
}
