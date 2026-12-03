"use client";

// hero 입력칸 · 칩의 첫 등장(hp-rise) 중에 초점이 오면 바로 끝 상태로 (작업 0442)
//   CSS 의 :focus-within 은 초점이 나가면 진행 중 위치로 되감겨 다시 투명해져서, 애니메이션 자체를 끝냄
import { finishOnFocus } from "@hav/ui/lib/motion/reveal";
import { useEffect, useRef } from "react";

export function useFinishOnFocus<T extends HTMLElement>(selector: string) {
  const ref = useRef<T>(null);
  useEffect(() => (ref.current ? finishOnFocus(ref.current, selector) : undefined), [selector]);
  return ref;
}
