// 흐름 · 모션 상태 확인용 — vitest 는 "움직임 줄이기"로 돌아, 이 스토리에서만 motion 의 값을 끄고 끝나면 되돌림
import { hasReducedMotionListener, prefersReducedMotion } from "motion-dom";

export function allowMotion() {
  const before = { listener: hasReducedMotionListener.current, reduce: prefersReducedMotion.current };
  hasReducedMotionListener.current = true;
  prefersReducedMotion.current = false;
  return () => {
    hasReducedMotionListener.current = before.listener;
    prefersReducedMotion.current = before.reduce;
  };
}

/** matchMedia 로 직접 읽는 부품용 — 이 스토리에서만 "움직임 줄이기"를 켜거나 끔 · 끝나면 되돌림 (작업 0510) */
export function reducedMedia(reduce: boolean) {
  const real = window.matchMedia;
  window.matchMedia = (q: string) => real.call(window, q.includes("prefers-reduced-motion") ? (reduce ? "all" : "not all") : q);
  return () => {
    window.matchMedia = real;
  };
}

/** CSS 의 움직임 줄이기 갈래를 "줄이지 않음"으로 — no-preference 규칙을 켜고 reduce 규칙을 끔 · 끝나면 되돌림 (작업 0510) */
export function cssMotion() {
  const changed: [CSSMediaRule, string][] = [];
  const walk = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule && rule.media.mediaText.includes("prefers-reduced-motion")) {
        const before = rule.media.mediaText;
        changed.push([rule, before]);
        rule.media.mediaText = before.includes("no-preference") ? "all" : "not all";
      }
      if ("cssRules" in rule) walk((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of document.styleSheets) walk(sheet.cssRules);
  return () => changed.forEach(([rule, before]) => (rule.media.mediaText = before));
}

/** 이 스토리 전체를 "움직임 줄이기 아님"으로 — motion 라이브러리 · matchMedia · CSS 셋 다 */
export function fullMotion() {
  const back = [allowMotion(), reducedMedia(false), cssMotion()];
  return () => back.reverse().forEach((f) => f());
}
