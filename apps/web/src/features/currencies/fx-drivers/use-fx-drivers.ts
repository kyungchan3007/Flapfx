"use client";
// 고른 달 — 네 카드가 함께 씀 (작업 0536): 올림 · 누름 · 화살표 · Esc
import { type KeyboardEvent, type PointerEvent, useState } from "react";

export function useFxDrivers(count: number) {
  const [selected, setSelected] = useState<{ index: number; byKey: boolean } | null>(null);
  const clamp = (i: number) => Math.min(count - 1, Math.max(0, i));

  /** bars: 칸 가운데가 달 · 칸 수는 그 카드의 것(slots) — 첫 달이 같아 번호는 그대로 · 선: 양 끝이 첫 달 · 마지막 달 */
  const point = (e: PointerEvent<HTMLElement>, slots: number | null) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = (e.clientX - box.left) / box.width;
    setSelected({ index: clamp(slots ? Math.min(slots - 1, Math.floor(at * slots)) : Math.round(at * (count - 1))), byKey: false });
  };
  /** 손가락은 떼도 말풍선을 남김 (다른 곳을 누르면 초점이 빠지며 닫힘) */
  const leave = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") setSelected(null);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setSelected(null);
    const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!step) return;
    e.preventDefault();
    setSelected((cur) => ({ index: cur ? clamp(cur.index + step) : count - 1, byKey: true }));
  };
  const close = () => setSelected(null);

  return { index: selected?.index ?? null, announce: selected?.byKey ? selected.index : null, point, leave, key, close };
}
