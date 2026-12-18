"use client";

// 글자판 한 번 넘기기 (작업 0436) — 이 장이 처음 보일 때 data-flip="on" 을 붙이고 끝(CSS animation 은 다시 시작하지 않음 · 반복 없음) · 움직임 줄이기는 CSS 가 끔
import { useEffect, useRef } from "react";

export function useFlapOnce<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const slide = el.closest("[data-testid='hero-slide']");
    const on = () => {
      if (slide && slide.getAttribute("data-active") !== "true") return false;
      // 밀어서 들어온 장은 글자가 이미 보였음 — 다시 접지 않고 끝냄 (작업 0614)
      if (!slide?.closest("[data-drag]")) el.setAttribute("data-flip", "on");
      return true;
    };
    if (on() || !slide) return;
    const seen = new MutationObserver(() => {
      if (on()) seen.disconnect();
    });
    seen.observe(slide, { attributes: true, attributeFilter: ["data-active"] });
    return () => seen.disconnect();
  }, []);
  return ref;
}
