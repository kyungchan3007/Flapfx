"use client";

// 도시 칩 한 줄 · 더보기 판 상태 (작업 0437) — 폭을 재서 chip-row 로 나눔 · 폭 · 글꼴이 바뀌면 다시 · 고르면 닫힘 · Esc 닫힘(초점은 더보기 단추) · 바깥을 누르면 닫힘
import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { type ChipSizes, moreLabel, sizedLayout } from "./airfare-chips";

const NARROW = 500;

export function useCityChips(airports: string[], selected: string, choose: (airport: string) => void) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const [sizes, setSizes] = useState<ChipSizes | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const measure = measureRef.current;
    if (!root || !measure) return;
    const read = () => {
      setNarrow(window.innerWidth < NARROW);
      const width = (el: Element) => el.getBoundingClientRect().width;
      const more = measure.querySelector("[data-more]");
      setSizes({ chips: Array.from(measure.querySelectorAll("[data-chip]"), width), width: width(root), more: more ? width(more) : 0 });
    };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(root);
    // 글꼴이 늦게 오면 칩 폭이 바뀜
    Array.from(measure.children, (el) => watch.observe(el, { box: "border-box" }));
    return () => watch.disconnect();
  }, [narrow]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const layout = sizedLayout(airports, sizes, selected);
  /** 줄에 없는 도시 수 */
  const count = airports.length - layout.row.length;
  const shown = open && count > 0;
  const label = moreLabel(count, narrow);
  const close = () => {
    setOpen(false);
    moreRef.current?.focus();
  };
  return {
    ...layout,
    rootRef,
    measureRef,
    moreRef,
    panelId,
    narrow,
    count,
    open: shown,
    text: shown ? "접기 ▲" : label.text,
    /** 단추 글을 낭독할 앞부분과 장식 화살표로 나눔 (작업 0471) */
    words: (shown ? "접기 ▲" : label.text).slice(0, -1),
    arrow: (shown ? "접기 ▲" : label.text).slice(-1),
    /** 열렸을 때는 보이는 글이 이름 */
    name: shown ? undefined : label.name,
    /** 재기에 쓰는 가장 넓은 단추 글 */
    widest: moreLabel(airports.length, narrow).text,
    toggle: () => setOpen(!shown),
    choose,
    /** 판에서 고름 — 닫고 초점은 더보기 단추로(고른 칩이 판에서 줄로 옮겨 감) */
    chooseInPanel: (airport: string) => {
      choose(airport);
      close();
    },
    onKey: (e: KeyboardEvent) => {
      if (e.key === "Escape" && shown) {
        e.preventDefault();
        close();
      }
    },
    /** 초점이 칩 묶음 밖으로 나가면 닫음 */
    onBlur: (next: EventTarget | null) => {
      if (next && !rootRef.current?.contains(next as Node)) setOpen(false);
    },
  };
}
