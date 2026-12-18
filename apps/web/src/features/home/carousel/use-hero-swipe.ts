"use client";

// hero 를 손가락으로 밀기 (작업 0614) — 손가락을 1:1 로 따라오고, 놓은 속도를 이어받아 넘어가거나 제자리로
//   매 프레임 React 상태를 바꾸지 않고 장(.hc-slide)의 style 만 바꿈 · 판정은 carousel.ts · 미는 동안 모양은 carousel.css 의 [data-drag]
import { animate } from "motion/react";
import { type MouseEvent, type PointerEvent as ReactPointerEvent, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { type SlideId, DRAG_SLOP, SLIDES, lockAxis, nextSlide, prevSlide, releaseVelocity, settleTarget, swipeDirection } from "./carousel";

const SPRING = { type: "spring", visualDuration: 0.35, bounce: 0 } as const;
/** 밀고 뗀 뒤 따라오는 click 을 막는 시간(ms) */
const CLICK_BLOCK_MS = 400;
/** 여기서 시작한 손짓은 받지 않음 — 환율 띠 · 입력 칸 · 제안 목록 */
const SKIP = '.rt, input, select, textarea, [role="listbox"]';

type Env = { enabled: boolean; still: boolean; active: SlideId; go: (id: SlideId) => void; setBusy: (busy: boolean) => void };
type Press = { pointerId: number; x0: number; y0: number; last: number; origin: number; base: number; moved: boolean; caught: boolean; onSlide: boolean; samples: { x: number; t: number }[]; off: () => void };

/** 안쪽 가로 스크롤 요소에서 시작했는가 */
function inSideScroller(from: Element, root: Element): boolean {
  for (let el: Element | null = from; el && el !== root; el = el.parentElement) {
    const { overflowX } = getComputedStyle(el);
    if ((overflowX === "auto" || overflowX === "scroll") && el.scrollWidth > el.clientWidth) return true;
  }
  return false;
}

const slideOf = (stack: HTMLElement, id: SlideId) => stack.querySelector<HTMLElement>(`.hc-slide[data-slide="${id}"]`);

/** 지금 장은 x · 옆 장 하나만 붙여서 보이고 나머지는 숨김 */
function paint(stack: HTMLElement, current: SlideId, x: number, width: number) {
  const place = new Map<SlideId, number>([[current, x]]);
  if (x < 0) place.set(nextSlide(current), x + width);
  if (x > 0) place.set(prevSlide(current), x - width);
  for (const id of SLIDES) {
    const el = slideOf(stack, id);
    if (!el) continue;
    const at = place.get(id);
    el.style.opacity = at === undefined ? "0" : "1";
    el.style.visibility = at === undefined ? "hidden" : "visible";
    el.style.transform = at === undefined ? "" : `translateX(${at}px)`;
  }
}

/** data-drag 를 둔 채 inline 값을 지우고 레이아웃을 한 번 읽은 뒤 뗌 — 바로 떼면 옆 장이 전환 시간 동안 겹쳐 비침 */
function clear(stack: HTMLElement) {
  for (const id of SLIDES) {
    const el = slideOf(stack, id);
    if (el) el.style.transform = el.style.opacity = el.style.visibility = "";
  }
  void stack.offsetWidth;
  stack.removeAttribute("data-drag");
}

function createSwipe() {
  let env: Env;
  let stack: HTMLElement | null = null;
  let current: SlideId = SLIDES[0];
  let x = 0;
  let width = 0;
  let press: Press | null = null;
  let stop: (() => void) | null = null;
  let blockUntil = 0;

  const drop = () => {
    press?.off();
    press = null;
  };
  const finish = () => {
    stop?.();
    stop = null;
    x = 0;
    if (stack?.hasAttribute("data-drag")) clear(stack);
    if (!press) env.setBusy(false);
  };
  /** x → 0 · 0 을 지나치면 거기서 끝냄(반대쪽 장이 비치지 않게) */
  const settle = (velocity: number) => {
    if (x === 0) {
      // 바로 끝내지 않음 — 켜진 장을 지켜보는 쪽(글자 넘김)이 data-drag 를 볼 수 있게 한 프레임 뒤
      const frame = requestAnimationFrame(finish);
      stop = () => cancelAnimationFrame(frame);
      return;
    }
    const from = Math.sign(x);
    const spring = animate(x, 0, {
      ...SPRING,
      velocity,
      onUpdate: (v) => {
        if (Math.sign(v) !== from) return finish();
        x = v;
        if (stack) paint(stack, current, x, width);
      },
      onComplete: finish,
    });
    stop = () => spring.stop();
  };

  const release = (cancelled: boolean) => {
    const p = press;
    if (!p) return;
    drop();
    if (!cancelled && (p.moved || (p.caught && p.onSlide))) blockUntil = performance.now() + CLICK_BLOCK_MS;
    const moved = p.moved && !cancelled;
    if (env.still) {
      const dir = moved ? swipeDirection(p.last - p.x0) : null;
      if (dir) env.go(dir === "next" ? nextSlide(env.active) : prevSlide(env.active));
      env.setBusy(false);
      return;
    }
    if (!p.moved && !p.caught) return env.setBusy(false);
    const velocity = moved ? releaseVelocity(p.samples, performance.now()) : 0;
    const to = moved ? settleTarget(x, velocity, width) : null;
    if (to && stack) {
      current = to === "next" ? nextSlide(current) : prevSlide(current);
      x += to === "next" ? width : -width;
      paint(stack, current, x, width);
      flushSync(() => env.go(current)); // 놓는 순간 지금 장이 바뀜 · 보이는 자리는 그대로
    }
    settle(velocity);
  };

  const move = (e: PointerEvent) => {
    const p = press;
    if (!p || !stack || e.pointerId !== p.pointerId) return;
    p.last = e.clientX;
    p.samples.push({ x: e.clientX, t: performance.now() }); // 방향이 정해지기 전 이동도 속도에 넣음
    if (!p.moved) {
      const axis = lockAxis(e.clientX - p.x0, e.clientY - p.y0);
      if (!axis) return;
      if (axis === "y") {
        // 세로는 페이지 스크롤 — 움직이던 장을 잡았었으면 제자리로
        drop();
        if (p.caught) settle(0);
        else env.setBusy(false);
        return;
      }
      p.moved = true;
      // 처음 닿은 점에서 DRAG_SLOP 만큼 간 점이 원점 — 튀지 않고, 이동 이벤트 하나로 온 빠른 손짓도 거리가 남음
      p.origin = p.x0 + Math.sign(e.clientX - p.x0) * DRAG_SLOP;
      if (!env.still) stack.setAttribute("data-drag", "");
    }
    if (env.still) return;
    x = Math.max(-width, Math.min(width, p.base + e.clientX - p.origin));
    paint(stack, current, x, width);
  };

  return {
    set: (next: Env) => {
      env = next;
    },
    /** 점 · 단추 · 자동 넘김으로 장이 바뀌면 바로 정리 */
    follow: (active: SlideId) => {
      if (current === active) return;
      drop();
      finish();
    },
    abort: () => {
      drop();
      finish();
    },
    down: (e: ReactPointerEvent<HTMLElement>) => {
      if (!e.isPrimary) return;
      blockUntil = 0;
      if (!env.enabled || e.pointerType !== "touch") return;
      const target = e.target as Element;
      if (target.closest(SKIP) || inSideScroller(target, e.currentTarget)) return;
      const found = e.currentTarget.querySelector<HTMLElement>(".hc-stack");
      if (!found) return;
      drop();
      stop?.();
      stop = null;
      stack = found;
      width = found.getBoundingClientRect().width;
      const caught = found.hasAttribute("data-drag"); // 자리를 잡는 중인 장을 다시 잡음
      if (!caught) {
        current = env.active;
        x = 0;
      }
      const up = (ev: PointerEvent) => {
        if (ev.pointerId === press?.pointerId) release(false);
      };
      const cancel = (ev: PointerEvent) => {
        if (ev.pointerId === press?.pointerId) release(true);
      };
      // 만지던 요소가 다시 그려져 사라져도 끝을 놓치지 않게 window 에서 받음
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
      const off = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", cancel);
      };
      press = { pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, last: e.clientX, origin: e.clientX, base: x, moved: false, caught, onSlide: found.contains(target), samples: [{ x: e.clientX, t: performance.now() }], off };
      env.setBusy(true);
    },
    /** 밀고 뗀 자리의 링크 · 단추는 누르지 않음 · 키보드 click(detail 0)은 그대로 */
    click: (e: MouseEvent<HTMLElement>) => {
      if (e.detail === 0 || performance.now() >= blockUntil) return;
      blockUntil = 0;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

export function useHeroSwipe({ enabled, still, active, go, setBusy }: Env) {
  const [swipe] = useState(createSwipe);
  useLayoutEffect(() => {
    swipe.set({ enabled, still, active, go, setBusy });
  });
  useLayoutEffect(() => {
    swipe.follow(active);
  }, [swipe, active]);
  // 움직임 줄이기 · 기간이 바뀌거나 화면에서 사라지면 바로 정리
  useLayoutEffect(() => () => swipe.abort(), [swipe, still, enabled]);
  return { onPointerDown: swipe.down, onClickCapture: swipe.click };
}
