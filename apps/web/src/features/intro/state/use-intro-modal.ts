// 인트로가 열린 동안의 키보드 · 낭독기 규칙 (작업 0460) — 뒤 화면 inert · Tab 은 인트로 안에서만 · Esc = 건너뛰기 · 닫히면 초점을 본문 시작으로
import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

/** 지금 Tab 으로 갈 수 있는 인트로 안 부품 (DOM 순서) */
const tabbables = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => el.tabIndex >= 0 && !el.matches(":disabled") && !el.closest("[inert]") && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden",
  );

export function useIntroModal({ root, closed, onEscape }: { root: () => HTMLElement | null; closed: boolean; onEscape: () => void }) {
  // 최신 값을 한 번 붙인 리스너가 읽도록
  const latest = useRef({ root, onEscape });
  useEffect(() => {
    latest.current = { root, onEscape };
  });

  useEffect(() => {
    if (closed) return;
    const dialog = latest.current.root();
    if (!dialog) return;
    // 인트로에서 body 까지 올라가며 형제(머리 · 본문 · 바닥 · 본문 바로가기)를 막음 — 원래 inert 였던 것은 그대로 둠
    const blocked: HTMLElement[] = [];
    for (let node: HTMLElement = dialog; node !== document.body && node.parentElement; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          blocked.push(sibling);
        }
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing) return; // 한글 조합을 끝내는 키는 건드리지 않음
      if (e.key === "Escape") {
        e.preventDefault();
        latest.current.onEscape();
        return;
      }
      if (e.key !== "Tab") return;
      const list = tabbables(dialog);
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && dialog.contains(active);
      const target = e.shiftKey ? (!inside || active === first ? last : null) : !inside || active === last ? first : null;
      if (!target && list.length > 0) return;
      e.preventDefault();
      target?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      blocked.forEach((el) => {
        el.inert = false;
      });
    };
  }, [closed]);

  // 위 정리(inert 해제)가 끝난 뒤에 본문 시작으로
  useEffect(() => {
    if (closed) document.getElementById("main")?.focus({ preventScroll: true });
  }, [closed]);
}
