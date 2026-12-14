"use client";

// 모바일 메뉴 열고 닫기 (작업 0168 · 0312 에 nav-bar.tsx 에서 옮김) — 열려 있을 때 Esc 로 닫고 포커스를 버튼으로 돌려줌
//   작업 0511: 뒤 덮개를 눌러도 닫고 버튼으로 · 열린 동안 뒤 화면 잠금 · 초점이 메뉴 띠 밖으로 나가면 닫음 · 넓은 화면이 되면 닫음(잠금이 남지 않게)
import { type FocusEvent, useEffect, useId, useRef, useState } from "react";
import { useScrollLock } from "../side-panel/use-scroll-lock";

/** NavBar 의 sm (한 줄 메뉴가 되는 폭) */
const WIDE = "(min-width: 40rem)";

export function useNavMenu() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const button = useRef<HTMLButtonElement>(null);
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia(WIDE);
    const onChange = () => wide.matches && setOpen(false);
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  /** 덮개를 누름 — 닫고 초점은 메뉴 버튼 */
  const dismiss = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };
  /** 초점이 메뉴 띠 밖 요소로 옮겨 가면 닫음(덮개 뒤를 Tab 으로 다니지 않게) */
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };
  return { open, toggle: () => setOpen((v) => !v), close: () => setOpen(false), dismiss, onBlur, menuId, button };
}
