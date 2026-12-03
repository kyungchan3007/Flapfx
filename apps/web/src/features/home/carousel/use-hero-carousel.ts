"use client";

// hero 캐러셀 상태 (작업 0385 · 0436) — 고른 장 · 자동 넘김(setTimeout 한 개 · 남은 시간부터) · 마우스 · 초점 멈춤 · 입력하면 영구 끔 · 옆으로 밀기
//   매 프레임 상태를 바꾸지 않음 — 노란 줄은 CSS animation(지속 시간 = 장 시간 · 멈춤은 animation-play-state)이 그림
//   멈춤 · 재생 단추: stopped 를 사람이 바꿈 · 움직임 줄이기면 처음부터 꺼짐 · 사람이 넘긴 때만 aria-live polite
//   세 장은 home 이 서버에서 만들어 넘긴 요소라 여기 상태가 바뀌어도 hero 안은 다시 그려지지 않음
import { useStill } from "@hav/ui/hooks/motion/use-still";
import { type FocusEvent, type FormEvent, type TouchEvent, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HERO_ATTR, heroOf } from "../dec-sea/sea-period";
import { type SlideId, SLIDES, isEntryField, nextSlide, prevSlide, remainingMs, slideMs, swipeDirection } from "./carousel";

const none = () => () => {};
/** 기간 안(12월 동남아)인가 — 서버 그림은 기간 안으로 두고 붙은 뒤 지금 시각으로 맞춤 (보이는 쪽은 CSS 가 html data-hero 로 먼저 정함) */
const useSeaPeriodNow = (): boolean => useSyncExternalStore(none, () => heroOf(Date.now()) === "sea", () => true);

export function useHeroCarousel() {
  const still = useStill(); // 첫 그림은 서버와 같게 · 붙은 뒤 움직임 줄이기를 읽음 (작업 0457)
  const inPeriod = useSeaPeriodNow();
  const [shown, setShown] = useState<{ id: SlideId; epoch: number }>({ id: SLIDES[0], epoch: 0 });
  const [stopped, setStopped] = useState<boolean | null>(null); // null = 아직 안 정함 → 움직임 줄이기면 꺼짐
  const [held, setHeld] = useState(false);
  const [byHand, setByHand] = useState(false); // 마지막으로 넘긴 것이 사람인가 — 낭독기 알림
  const hover = useRef(false);
  const focused = useRef(false);
  const left = useRef(slideMs(SLIDES[0]));
  const startedAt = useRef(0);
  const fresh = useRef(true);
  const touchX = useRef<number | null>(null);

  const active: SlideId = inPeriod ? shown.id : "sea";
  const auto = inPeriod && !(stopped ?? still);

  // head 스크립트가 꺼졌거나 실패했을 때를 위해 붙은 뒤 같은 판정으로 한 번 더 맞춤
  useEffect(() => {
    document.documentElement.setAttribute(HERO_ATTR, heroOf(Date.now()));
  }, []);

  const show = useCallback((id: SlideId) => {
    fresh.current = true;
    setShown((s) => ({ id, epoch: s.epoch + 1 }));
  }, []);
  /** 사람이 넘김(점 · ‹ › · 밀기) */
  const go = (id: SlideId) => {
    setByHand(true);
    show(id);
  };

  useEffect(() => {
    if (fresh.current) {
      left.current = slideMs(shown.id);
      fresh.current = false;
    }
    if (!auto || held) return;
    startedAt.current = performance.now();
    const t = setTimeout(() => {
      setByHand(false);
      show(nextSlide(shown.id));
    }, left.current);
    return () => {
      clearTimeout(t);
      if (!fresh.current) left.current = remainingMs(shown.id, slideMs(shown.id) - left.current + (performance.now() - startedAt.current));
    };
  }, [auto, held, shown, show]);

  // 지금 장을 html 에 알림(장이 바뀔 때만) — 상단 메뉴 바탕을 hero 와 같은 색으로 CSS 가 칠함 (작업 0386 · 메뉴와 React 상태를 나누지 않음)
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-slide", active);
    return () => root.removeAttribute("data-slide");
  }, [active]);

  const hold = useCallback(() => setHeld(hover.current || focused.current), []);

  const bind = {
    onMouseEnter: () => {
      hover.current = true;
      hold();
    },
    onMouseLeave: () => {
      hover.current = false;
      hold();
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest(".hc-slide")) setByHand(false); // 장 안에서 만지는 동안의 바뀜(숫자 칸 · 제안)은 알리지 않음
      if (target.closest("[data-play]")) {
        focused.current = false; // 멈춤 · 재생 단추의 초점은 멈춤으로 치지 않음 — 재생을 누른 자리에서 바로 흘러야 함
        hold();
        return;
      }
      if (isEntryField((e.target as HTMLElement).tagName)) setStopped(true);
      focused.current = true;
      hold();
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
      focused.current = false;
      hold();
    },
    onInput: (e: FormEvent<HTMLElement>) => {
      if (isEntryField((e.target as HTMLElement).tagName)) setStopped(true);
    },
    onTouchStart: (e: TouchEvent<HTMLElement>) => {
      touchX.current = e.touches[0]?.clientX ?? null;
    },
    onTouchEnd: (e: TouchEvent<HTMLElement>) => {
      const x0 = touchX.current;
      touchX.current = null;
      if (x0 === null) return;
      const dir = swipeDirection((e.changedTouches[0]?.clientX ?? x0) - x0);
      if (dir === "next") go(nextSlide(active));
      if (dir === "prev") go(prevSlide(active));
    },
  };

  return {
    active,
    epoch: shown.epoch,
    auto,
    held,
    inPeriod,
    live: byHand ? ("polite" as const) : ("off" as const),
    toggle: () => {
      setByHand(false);
      setStopped(auto);
    },
    bind,
    pick: (id: SlideId) => {
      if (id !== active) go(id);
    },
    next: () => go(nextSlide(active)),
    prev: () => go(prevSlide(active)),
  };
}
