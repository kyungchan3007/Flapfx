"use client";

// 입력칸 안내 글 (작업 0441) — 칸에 한 줄로 다 들어가면 원래 글 · 좁아서 잘리면 짧은 글 (낭독기 이름은 늘 원래 글 · 글자 크기 · 높이 그대로)
//   placeholder 는 속성이라 CSS 로 바꿀 수 없어 칸 폭과 글 폭을 재서 정함 · 칸 폭 · 글꼴이 바뀌면 다시 잼
import { useCallback, useEffect, useState } from "react";

export function useFitPlaceholder(full: string, short: string) {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    if (!input) return;
    const pen = document.createElement("canvas").getContext("2d");
    if (!pen) return;
    const measure = () => {
      const s = getComputedStyle(input);
      const room = input.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      if (room <= 0) return; // 숨은 장 — 보일 때 다시 잼
      pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      setCut(pen.measureText(full).width + 1 > room);
    };
    const watch = new ResizeObserver(measure); // 처음 한 번도 알려 줌
    watch.observe(input);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      watch.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [full, input]);

  const attach = useCallback((el: HTMLInputElement | null) => setInput(el), []);
  return { attach, placeholder: cut ? short : full };
}
