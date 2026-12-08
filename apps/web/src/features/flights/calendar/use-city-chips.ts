"use client";

// 도시 칩 한 줄 · 더보기 판 상태 (작업 0437) — 폭을 재서 chip-row 로 나눔 · 폭 · 글꼴이 바뀌면 다시 · 고르면 닫힘 · Esc 닫힘(초점은 더보기 단추) · 바깥을 누르면 닫힘
//   휴대폰(640 미만)은 판 대신 아래에서 뜨는 시트 — 열기 · 닫기 · 초점 · 스크롤 잠금은 공통 use-chip-sheet (작업 0511)
import { useChipSheet, usePhone } from "@/shared/sheet/use-chip-sheet";
import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { type ChipSizes, moreLabel, sizedLayout } from "./airfare-chips";

const NARROW = 500;

export function useCityChips(airports: string[], selected: string, choose: (airport: string) => void) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const sheet = useChipSheet(choose);
  const { btnRef: moreRef, mounted: sheetMounted, close: closeSheet } = sheet;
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

  // 휴대폰 ↔ 넓은 화면이 바뀌면 판 · 시트를 모두 닫음 — 되돌아와도 판이 저절로 다시 열리지 않고 스크롤 잠금이 남지 않게
  const [wasPhone, setWasPhone] = useState(phone);
  /** 폭이 바뀌어 판을 닫은 횟수 — 늘면 초점을 더보기 단추로 */
  const [droppedByWidth, setDroppedByWidth] = useState(0);
  if (wasPhone !== phone) {
    // 그리는 중 바뀐 것을 알아챔(공식 방식)
    setWasPhone(phone);
    if (open) {
      setOpen(false);
      setDroppedByWidth((n) => n + 1);
    }
  }
  useEffect(() => {
    if (droppedByWidth > 0) moreRef.current?.focus({ preventScroll: true });
  }, [droppedByWidth, moreRef]);
  // 시트를 연 채 넓어지면 닫음 — 닫힌 뒤 초점은 use-chip-sheet 가 옮김
  useEffect(() => {
    if (!phone && sheetMounted) closeSheet();
  }, [phone, sheetMounted, closeSheet]);

  const layout = sizedLayout(airports, sizes, selected);
  /** 줄에 없는 도시 수 */
  const count = airports.length - layout.row.length;
  /** 넓은 화면의 판이 열림 */
  const shown = !phone && open && count > 0;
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
    open: phone ? sheet.open : shown,
    phone,
    panel: shown,
    sheet: { mounted: phone && sheetMounted, panelRef: sheet.panelRef, backdropRef: sheet.backdropRef, onKeyDown: sheet.onKeyDown, close: closeSheet },
    text: shown ? "접기 ▲" : label.text,
    /** 단추 글을 낭독할 앞부분과 장식 화살표로 나눔 (작업 0471) */
    words: (shown ? "접기 ▲" : label.text).slice(0, -1),
    arrow: (shown ? "접기 ▲" : label.text).slice(-1),
    /** 열렸을 때는 보이는 글이 이름 */
    name: shown ? undefined : label.name,
    /** 재기에 쓰는 가장 넓은 단추 글 */
    widest: moreLabel(airports.length, narrow).text,
    toggle: () => (phone ? sheet.show() : setOpen(!shown)),
    choose,
    /** 시트에서 고름 — 먼저 닫고 고름 */
    chooseInSheet: (airport: string) => void sheet.choose(airport),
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
