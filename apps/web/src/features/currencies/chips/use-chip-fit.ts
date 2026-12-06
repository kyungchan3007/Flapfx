"use client";

// 휴대폰 칩 줄 폭 재기 (작업 0494) — 칩 · 더보기 폭과 줄 폭을 재서 한 줄에 들어가는 칩 수를 정함(chip-fit.ts)
//   서버 첫 그림 · 아직 못 쟀을 때는 지금처럼(5개 + 더보기) 그리고 넘치는 칩은 CSS 가 잘라 숨김 → 잰 뒤에는 칩 수만 바뀌고 줄 높이는 같음
//   잰 칩 폭은 기억해 둠(줄에서 빠진 칩의 폭도 줄이 넓어질 때 필요) · 못 잰 칩은 잰 칩의 평균 · 640 이상이면 재지 않음
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { chipFit } from "./chip-fit";
import { CHIP_MAX } from "./recent-chips";

const GAP = 8; // gap-2
const MORE_GUESS = 104;
const QUERY = "(max-width: 639.98px)";

const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** 휴대폰 폭(640 미만) — 서버 첫 그림 · 하이드레이션 중에는 false */
export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);

/** list = 칩 줄에 놓일 전체 순서(휴대폰은 지금 통화가 첫 칸) · 돌려주는 shown = 줄에 그릴 칩 수(못 쟀으면 null) */
export function useChipFit(list: string[], phone: boolean) {
  const ul = useRef<HTMLUListElement>(null);
  const widths = useRef(new Map<string, number>());
  const [fit, setFit] = useState<{ key: string; shown: number } | null>(null);
  const key = list.join(",");
  useEffect(() => {
    const codes = key === "" ? [] : key.split(",");
    const el = ul.current;
    if (!phone || !el) return;
    const measure = () => {
      el.querySelectorAll<HTMLElement>("[data-chip-code]").forEach((li) => widths.current.set(li.dataset.chipCode ?? "", li.getBoundingClientRect().width));
      const known = [...widths.current.values()];
      const avg = known.length > 0 ? known.reduce((s, w) => s + w, 0) / known.length : 90;
      const more = el.querySelector<HTMLElement>("[data-chip-more]")?.getBoundingClientRect().width ?? MORE_GUESS;
      // 줄 밖(CHIP_MAX 번째 뒤)은 그리지 않으므로 폭을 무한으로 두어 들어가지 않게 함
      const ws = codes.map((c, i) => (i >= CHIP_MAX ? Number.POSITIVE_INFINITY : (widths.current.get(c) ?? avg)));
      const { shown } = chipFit({ widths: ws, rowWidth: el.clientWidth, gap: GAP, moreWidth: more });
      setFit((p) => (p && p.key === key && p.shown === shown ? p : { key, shown }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll("li").forEach((li) => ro.observe(li));
    return () => ro.disconnect();
  }, [phone, key, fit?.shown]);
  return { ref: ul, shown: phone && fit && fit.key === key ? fit.shown : null };
}
