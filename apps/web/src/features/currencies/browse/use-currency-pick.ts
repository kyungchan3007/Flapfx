"use client";

// 통화 고르기 — 칩 · 목록 · 더보기 상자 어디서 골라도 같은 순서 (작업 0231 · 모션 7)
//   고름 → (환율 자리가 화면 위로 벗어나 있으면) 환율 자리까지 부드럽게 올라감 → 칩 줄 맨 앞에 붙임(저장) → 클라이언트 이동(router.push · 주소 /currencies/XXX · 정적 자료 · 실행 중 API 없음)
//   연타하면 마지막 통화만 저장 · 이동함(올라감은 끊지 않음 · 작업 0589)
//   움직임 줄이기면 올라감 · 칩 밀림 없이 바로 · 올라가기만 함(이미 위쪽이면 내려가지 않음) · 칩에서 골랐으면 그 칩 국기 자리를 적어 둠(국기 날아감의 출발)
import { useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { sharedGuard, useBusy } from "@/shared/tap/use-tap-guard";
import { rememberSwitch, setFlyOrigin, touchSwitch, withSwitch } from "../switch/switch-memory";
import { needsScroll, scrollDuration, scrollTarget } from "../switch/switch-motion";
import { useCurrentCode } from "./use-currency-list";

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

/** 환율 자리까지 올라감 — 끝나면 resolve(true) · 이미 거의 맞거나 위쪽이면 resolve(false) */
function scrollUp(reduce: boolean): Promise<boolean> {
  const kicker = document.querySelector('[data-testid="currency-kicker"]');
  if (!kicker) return Promise.resolve(false);
  const navH = document.querySelector("header")?.getBoundingClientRect().bottom ?? 72;
  const target = scrollTarget(kicker.getBoundingClientRect().top, window.scrollY, navH);
  // 올라가기만 함 — 이미 환율 자리가 위쪽이면 그대로
  if (window.scrollY <= target || !needsScroll(window.scrollY, target)) return Promise.resolve(false);
  if (reduce) {
    window.scrollTo({ top: target, behavior: "instant" });
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const from = window.scrollY;
    const dist = target - from;
    const dur = scrollDuration(dist);
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: from + dist * ease(k), behavior: "instant" });
      if (k < 1) requestAnimationFrame(step);
      else resolve(true);
    };
    requestAnimationFrame(step);
  });
}

/** 저장 · 이동 직전에 연타를 모으는 시간(ms) — 움직임이 아니라 입력 모으기라 움직임 줄이기에도 둠 */
const PICK_WAIT = 120;

type Commit = (codes: string[], current: string, code: string) => void;
type Pick = { codes: string[]; current: string; code: string; commit: Commit; reduce: boolean; go: (href: string) => void };

/** 칩 · 목록 · 더보기가 함께 쓰는 고르기 흐름 — 올라간 뒤에도 마지막 누름일 때만 저장 · 이동 */
const pickFlow = sharedGuard(async (isLatest, { codes, current, code, commit, reduce, go }: Pick) => {
  if (code === current) return; // 지금 통화를 다시 누름 = 앞서 누른 것만 끊음
  touchSwitch();
  await scrollUp(reduce);
  await new Promise((r) => setTimeout(r, PICK_WAIT));
  if (!isLatest()) return;
  commit(codes, current, code); // 칩 줄 맨 앞에 붙임(저장)
  rememberSwitch(withSwitch(current, {}));
  go(`/currencies/${code}`);
}, "latest");

export function useCurrencyPick(codes: string[], commit: Commit) {
  const router = useRouter();
  const reduce = !!useReducedMotion();
  const current = useCurrentCode();
  const busy = useBusy(pickFlow);
  /** 통화를 고름 — 일반 왼쪽 클릭만 가로채고(새 탭 · 키 조합은 링크 그대로) · fromEl 이 칩이면 그 국기 자리를 적어 둠 */
  const pick = async (code: string, e?: MouseEvent, fromEl?: Element | null) => {
    if (e && (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    e?.preventDefault();
    if (code === current && !pickFlow.isBusy()) return;
    if (code !== current) {
      const svg = fromEl?.querySelector("svg");
      if (svg) {
        const r = svg.getBoundingClientRect();
        setFlyOrigin({ x: r.x, y: r.y, width: r.width, height: r.height });
      } else setFlyOrigin(null);
    }
    await pickFlow.call({ codes, current, code, commit, reduce, go: (href) => router.push(href, { scroll: false }) });
  };
  return { pick, current, busy };
}
