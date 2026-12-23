"use client";

// 내려 읽는 동안 탭 바를 줄일지 (작업 0628 의 바닥 띠 숨김을 작업 0641 에 옮김) — 판정은 tab-scroll.ts 의 nextScroll · 여기서는 스크롤을 passive + rAF 로 묶어 읽고 방향이 바뀔 때만 다시 그림
//   주소가 바뀌면 지금 자리에서 원래 크기로 다시 시작 · 폭은 재지 않음(탭 바는 CSS 가 640 미만에서만 보임)
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { type ScrollState, nextScroll } from "./tab-scroll";

export function useScrollSmall(): boolean {
  const pathname = usePathname(); // .tsx 는 next/navigation 훅을 직접 부르지 않아(role-boundary) 이 훅이 읽음
  // 어느 주소에서 정한 값인지 함께 둠 — 주소가 바뀌면 값이 저절로 "보임"이 됨
  const [state, setState] = useState({ pathname, away: false });
  useEffect(() => {
    let st: ScrollState = { y: Math.max(0, window.scrollY), away: false };
    let raf = 0;
    const read = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = nextScroll(st, window.scrollY, max);
      if (next === st) return;
      st = next;
      setState((cur) => (cur.pathname === pathname && cur.away === next.away ? cur : { pathname, away: next.away }));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);
  return state.pathname === pathname && state.away;
}
