// 작업 0589 (#835) 연타 방어 공통 함수 — guard(무시 · 마지막 것만) · coalesce(저장 모으기)
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { coalesce, guard } from "./tap-guard";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** 100ms 걸리는 흐름 — 시작한 값 · 끝까지 간 값을 남김 */
function flow(mode: "ignore" | "latest") {
  const started: number[] = [];
  const done: number[] = [];
  const busy: boolean[] = [];
  const call = guard(
    async (isLatest: () => boolean, value: number) => {
      started.push(value);
      await wait(100);
      if (isLatest()) done.push(value);
    },
    mode,
    (now) => busy.push(now),
  );
  return { call, started, done, busy };
}
const five = (call: (value: number) => unknown) => [1, 2, 3, 4, 5].forEach((n) => void call(n));

describe("마지막 것만", () => {
  it("다섯 번 빠르게 → 끝까지 가는 것은 마지막 값 하나", async () => {
    const f = flow("latest");
    five(f.call);
    await vi.advanceTimersByTimeAsync(100);
    expect(f.done).toEqual([5]);
  });

  it("마지막 흐름이 끝날 때까지 진행 중 · 끝나면 풀림", async () => {
    const f = flow("latest");
    void f.call(1);
    await vi.advanceTimersByTimeAsync(60);
    void f.call(2);
    await vi.advanceTimersByTimeAsync(60); // 1 은 끝났고 2 는 아직
    expect(f.busy.at(-1)).toBe(true);
    expect(f.done).toEqual([]);
    await vi.advanceTimersByTimeAsync(40);
    expect(f.busy.at(-1)).toBe(false);
    expect(f.done).toEqual([2]);
  });
});

describe("무시", () => {
  it("다섯 번 빠르게 → 실행 한 번 · 첫 값", async () => {
    const f = flow("ignore");
    five(f.call);
    expect(f.busy.at(-1)).toBe(true);
    await vi.advanceTimersByTimeAsync(100);
    expect(f.started).toEqual([1]);
    expect(f.done).toEqual([1]);
    expect(f.busy.at(-1)).toBe(false);
  });

  it("끝난 뒤에는 다시 받음", async () => {
    const f = flow("ignore");
    void f.call(1);
    await vi.advanceTimersByTimeAsync(100);
    void f.call(2);
    await vi.advanceTimersByTimeAsync(100);
    expect(f.done).toEqual([1, 2]);
  });
});

describe("흐름이 실패해도", () => {
  it.each(["ignore", "latest"] as const)("%s: 잠금이 풀려 다음 누름이 실행됨", async (mode) => {
    const run = vi.fn(async () => {
      throw new Error("실패");
    });
    const busy: boolean[] = [];
    const call = guard(run, mode, (now) => busy.push(now));
    await expect(call()).rejects.toThrow("실패");
    expect(busy.at(-1)).toBe(false);
    await expect(call()).rejects.toThrow("실패");
    expect(run).toHaveBeenCalledTimes(2);
  });
});

describe("저장 모으기", () => {
  it("다섯 번 빠르게 → 쓰기 한 번 · 마지막 값", async () => {
    const write = vi.fn();
    const save = coalesce(write, 200);
    five(save.set);
    expect(write).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(write.mock.calls).toEqual([[5]]);
  });

  it("flush → 남은 값을 바로 쓰고 다시 쓰지 않음", async () => {
    const write = vi.fn();
    const save = coalesce(write, 200);
    save.set(1);
    save.set(2);
    save.flush();
    expect(write.mock.calls).toEqual([[2]]);
    await vi.advanceTimersByTimeAsync(500);
    save.flush();
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("남은 값이 없으면 flush 는 아무것도 쓰지 않음", () => {
    const write = vi.fn();
    coalesce(write, 200).flush();
    expect(write).not.toHaveBeenCalled();
  });
});
