"use client";

// 칩 줄 밀림 — FLIP (작업 0231): 그리기 전 자리(옛 자리)를 기억해 두었다가 바뀐 뒤 옛 자리에서 새 자리로 미끄러짐
//   새 칩은 작게 커지며 들어오고 · 밀려 나가는 칩(data-leaving)은 오른쪽으로 빠지며 사라짐 · 움직임 줄이기 · 다른 탭이 바꾼 것(enabled 거짓)은 움직임 없이 바로
//   자리는 문서 기준(스크롤이 바뀌어도 같게) · 처음 그림은 움직이지 않음
//   창 폭이 바뀐 뒤 아직 누르지 않았으면 옛 자리가 틀리므로 움직이지 않음 (작업 0618)
//   누르는 순간에 옛 자리를 다시 잼 — cause 를 준 곳은 늘 · 안 준 곳은 폭이 바뀐 뒤 첫 누름만 (누른 뒤 늦게 줄이 바뀌면 그때 잰 자리는 지나간 자리)
//   cause 를 주면 그 값이 앞 그림과 달라졌을 때만 움직임 (폭 · 글꼴 때문에 줄이 바뀌는 것은 제외)
import { type RefCallback, useCallback, useEffect, useLayoutEffect, useRef } from "react";

type Pos = { x: number; y: number };

function positions(els: Map<string, HTMLElement>): Map<string, Pos> {
  const out = new Map<string, Pos>();
  els.forEach((el, code) => {
    const r = el.getBoundingClientRect();
    out.set(code, { x: r.x + window.scrollX, y: r.y + window.scrollY });
  });
  return out;
}

export function useChipFlip(signature: string, enabled: boolean, cause?: string): (code: string) => RefCallback<HTMLElement> {
  const els = useRef(new Map<string, HTMLElement>());
  const prev = useRef(new Map<string, Pos>());
  const prevCause = useRef(cause);
  /** 기억한 자리가 옛 창 폭의 것 */
  const stale = useRef(false);
  /** 누른 뒤 아직 다시 그리지 않음 */
  const clicked = useRef(false);
  const running = useRef(new WeakMap<HTMLElement, Animation>());
  const always = cause !== undefined;

  useEffect(() => {
    let width = window.innerWidth;
    // 휴대폰 주소창처럼 높이만 바뀐 것은 무시
    const resize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      stale.current = true;
    };
    // 잡기 단계 — 눌러서 줄이 바뀌기 전의, 화면에 보이는 자리
    const measure = () => {
      if (!always && !stale.current) return;
      prev.current = positions(els.current);
      stale.current = false;
      clicked.current = true;
    };
    window.addEventListener("resize", resize);
    document.addEventListener("click", measure, true);
    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("click", measure, true);
    };
  }, [always]);

  useLayoutEffect(() => {
    const moved = cause === undefined || cause !== prevCause.current;
    prevCause.current = cause;
    // 움직이는 중에 누른 것 — 옛 자리는 눌렀을 때 쟀으니, 새 자리는 앞 움직임을 걷고 잼
    if (clicked.current) els.current.forEach((el) => running.current.get(el)?.cancel());
    clicked.current = false;
    const now = positions(els.current);
    if (enabled && moved && prev.current.size > 0) {
      now.forEach((p, code) => {
        const el = els.current.get(code);
        const b = stale.current ? undefined : prev.current.get(code);
        if (!el) return;
        if (el.dataset.leaving === "true") {
          // 밀려 나가는 칩 — 옛 자리에서 오른쪽으로 빠지며 사라짐
          const dx = b ? b.x - p.x : 0;
          const dy = b ? b.y - p.y : 0;
          el.animate([{ transform: `translate(${dx}px,${dy}px)`, opacity: 1 }, { transform: `translate(${dx + 40}px,${dy}px) scale(.85)`, opacity: 0 }], { duration: 400, easing: "ease-in", fill: "forwards" });
        } else if (stale.current) {
          return;
        } else if (b) {
          const dx = b.x - p.x;
          const dy = b.y - p.y;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) running.current.set(el, el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,.9,.3,1)" }));
        } else running.current.set(el, el.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1.06)", offset: 0.7 }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,1.3,.5,1)" }));
      });
    }
    prev.current = now;
  }, [signature, enabled, cause]);
  return useCallback(
    (code: string) => (el: HTMLElement | null) => {
      if (el) els.current.set(code, el);
      else els.current.delete(code);
    },
    [],
  );
}
