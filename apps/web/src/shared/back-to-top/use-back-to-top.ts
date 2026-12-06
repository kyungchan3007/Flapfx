"use client";

// "맨 위로" 버튼의 상태 · 누름 (작업 0495) — 스크롤 · 크기 · 열린 창 변화를 rAF 로 묶어 읽음 · 공통 부품(@hav/ui)은 건드리지 않고 DOM 으로 열림을 봄
import { useCallback, useEffect, useState } from "react";
import { useFixedTicker } from "@/shared/ticker/use-fixed-ticker";
import { backToTopBottom, backToTopVisible } from "./back-to-top-view";

// 뒤를 막는 대화창(시트 · 패널) · 열린 메뉴 버튼 — 화면에 실제로 보일 때만 열림으로 침
const OVERLAY = '[aria-modal="true"], header button[aria-expanded="true"]';
const overlayOpen = (): boolean => [...document.querySelectorAll<HTMLElement>(OVERLAY)].some((el) => el.checkVisibility?.() ?? true);

const focusTop = () => {
  const target = document.querySelector<HTMLElement>("#main") ?? document.querySelector<HTMLElement>("h1");
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
};

// 부드럽게 올라가는 동안은 도착(scrollY 0)을 기다렸다가 초점 · 끝내 안 오면 멈춘 뒤 옮김
const focusAfterArrive = () => {
  const start = performance.now();
  let lastY = window.scrollY;
  let still = 0;
  const tick = () => {
    const y = window.scrollY;
    still = y === lastY ? still + 1 : 0;
    lastY = y;
    if (y <= 0 || still > 12 || performance.now() - start > 4000) return focusTop();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

export function useBackToTop() {
  const hasTicker = useFixedTicker();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setVisible(backToTopVisible(window.scrollY, window.innerHeight, overlayOpen()));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-modal", "aria-expanded", "hidden", "style", "class"] });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
    };
  }, []);

  const onClick = useCallback(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    if (reduce) focusTop();
    else focusAfterArrive();
  }, []);

  return { visible, bottom: backToTopBottom(hasTicker), onClick };
}
