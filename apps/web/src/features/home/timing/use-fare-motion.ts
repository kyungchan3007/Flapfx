"use client";

// 요금 판 모션 훅 (작업 0493) — 줄 · 막대는 화면에 들어올 때 한 번 · 움직임 줄이기 · 서버 첫 그림 · 자바스크립트 없음 = 처음부터 최종 모양
import { useCountUp } from "@hav/ui/hooks/count/use-count-up";
import { useInViewOnce } from "@hav/ui/hooks/view/use-in-view-once";
import { useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** done = 최종 모양 · wait = 들어오기 전(숨김) · run = 도는 중 */
export function useFarePhase() {
  const reduce = useReducedMotion();
  const { ref, seen } = useInViewOnce<HTMLOListElement>();
  const armed = useSyncExternalStore(noop, () => true, () => false); // 서버 · 하이드레이션 첫 그림은 false(최종 모양) · 붙은 뒤 true
  const phase: "done" | "wait" | "run" = reduce || !armed ? "done" : seen ? "run" : "wait";
  return { ref, phase };
}

/** 가격 글 — 세는 동안은 "26.8만 원" 꼴로 · 끝나면 최종 글 그대로 */
export function usePriceCount(price: number, finalText: string, index: number) {
  const { ref, value } = useCountUp<HTMLSpanElement>(price / 10000, { digits: 1, delayMs: index * 70 });
  return { ref, text: value === price / 10000 ? finalText : `${value.toFixed(1)}만 원` };
}
