// 멈춘 시계 (작업 0510) — rAF · performance.now · setTimeout · setInterval 을 가짜로 바꿔, 모션을 실제 시간을 기다리지 않고 한 프레임씩 돌림
//   storybook/test 에는 가짜 타이머가 없고 vitest 의 vi 는 스토리북 화면에서 못 써 직접 둠 · 끝나면 restore()
import { hasReducedMotionListener, prefersReducedMotion } from "motion-dom";

/** 화면 반영만 기다림 — 시간을 재지 않고 프레임만 넘김 (IntersectionObserver · 스타일 적용) */
export const frames = async (n = 2) => {
  for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r));
};
/** 끝이 있는 CSS · 브라우저 애니메이션을 기다리지 않고 끝 상태로 */
export const finishAnimations = async (list: Animation[] = document.getAnimations()) => {
  list.filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).forEach((a) => a.finish());
  await frames();
};

/** vitest 는 "움직임 줄이기"로 돌아, 이 스토리에서만 motion 의 값을 끔 */
export function allowMotion() {
  const before = { listener: hasReducedMotionListener.current, reduce: prefersReducedMotion.current };
  hasReducedMotionListener.current = true;
  prefersReducedMotion.current = false;
  return () => {
    hasReducedMotionListener.current = before.listener;
    prefersReducedMotion.current = before.reduce;
  };
}

type Timer = { at: number; every: number | null; fn: () => void };

export function fakeClock() {
  const real = {
    raf: window.requestAnimationFrame,
    caf: window.cancelAnimationFrame,
    setTimeout: window.setTimeout,
    clearTimeout: window.clearTimeout,
    setInterval: window.setInterval,
    clearInterval: window.clearInterval,
  };
  const start = performance.now();
  let now = start;
  let id = 1_000_000;
  const frames = new Map<number, FrameRequestCallback>();
  const timers = new Map<number, Timer>();
  const add = (fn: unknown, ms: number | undefined, every: boolean, args: unknown[]) => {
    const delay = Math.max(0, ms ?? 0);
    timers.set(++id, { at: now + delay, every: every ? Math.max(1, delay) : null, fn: () => (fn as (...a: unknown[]) => void)(...args) });
    return id;
  };
  window.requestAnimationFrame = (cb) => (frames.set(++id, cb), id);
  window.cancelAnimationFrame = (n) => void frames.delete(n);
  window.setTimeout = ((fn: unknown, ms?: number, ...args: unknown[]) => add(fn, ms, false, args)) as typeof window.setTimeout;
  window.setInterval = ((fn: unknown, ms?: number, ...args: unknown[]) => add(fn, ms, true, args)) as typeof window.setInterval;
  window.clearTimeout = ((n?: number) => void (n !== undefined && (timers.delete(n) || real.clearTimeout.call(window, n)))) as typeof window.clearTimeout;
  window.clearInterval = ((n?: number) => void (n !== undefined && (timers.delete(n) || real.clearInterval.call(window, n)))) as typeof window.clearInterval;
  Object.defineProperty(performance, "now", { configurable: true, value: () => now });

  /** React 가 상태를 그리도록 작업 대기열을 비움 (시간은 흐르지 않음) */
  const flush = async () => {
    for (let i = 0; i < 4; i++)
      await new Promise<void>((done) => {
        const c = new MessageChannel();
        c.port1.onmessage = () => done();
        c.port2.postMessage(0);
      });
  };
  /** 브라우저가 화면을 한 번 그려 IntersectionObserver · ResizeObserver 를 전달하게 함 (가짜 시계는 그대로) */
  const paint = async () => {
    await new Promise<void>((done) => real.raf.call(window, () => real.raf.call(window, () => done())));
    await new Promise<void>((done) => real.setTimeout.call(window, done, 0));
    await flush();
  };
  const tick = async (ms = 16) => {
    const end = now + ms;
    for (;;) {
      const due = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      const [key, t] = due;
      now = Math.max(now, t.at);
      if (t.every === null) timers.delete(key);
      else t.at = now + t.every;
      t.fn();
      await flush();
    }
    now = end;
    const run = [...frames.values()];
    frames.clear();
    for (const cb of run) cb(now);
    await flush();
  };
  return {
    /** 시작부터 흐른 가짜 시간(ms) */
    elapsed: () => now - start,
    tick,
    paint,
    /** ms 만큼 한 프레임씩 흘리며 프레임마다 onFrame(흐른 ms) */
    async advance(ms: number, onFrame?: (t: number) => void, step = 16) {
      for (let t = step; t <= ms; t += step) {
        await tick(step);
        onFrame?.(t);
      }
    },
    restore() {
      Object.assign(window, { requestAnimationFrame: real.raf, cancelAnimationFrame: real.caf, setTimeout: real.setTimeout, clearTimeout: real.clearTimeout, setInterval: real.setInterval, clearInterval: real.clearInterval });
      delete (performance as { now?: unknown }).now;
    },
  };
}

export type Clock = ReturnType<typeof fakeClock>;

/**
 * 스토리 하나의 움직임 · 시계 — beforeEach: allowMotion · play: withClock(async (clock) => …)
 *   시계는 play 안에서만 가짜 (beforeEach 에서 바꾸면 그 뒤 스토리북 렌더가 멈춤) · play 가 끝나면 바로 되돌려 접근성 검사가 실제 시계로 돎
 */
export async function withClock(run: (clock: Clock) => Promise<void>) {
  const clock = fakeClock();
  try {
    await run(clock);
  } finally {
    clock.restore();
  }
}
