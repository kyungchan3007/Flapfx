"use client";

// hero 입력칸 · 칩의 첫 등장(hp-rise) 중에 초점이 한 번이라도 오면 묶음에 data-reveal-done 을 남겨 등장 모션을 끝냄 (작업 0442 · 모양은 hero.css)
//   붙을 때 이미 초점이 안에 있어도 같음
import { useEffect, useRef } from "react";

export function useFinishOnFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const done = () => {
      root.dataset.revealDone = "";
    };
    if (root.contains(document.activeElement)) done();
    root.addEventListener("focusin", done);
    return () => root.removeEventListener("focusin", done);
  }, []);
  return ref;
}
