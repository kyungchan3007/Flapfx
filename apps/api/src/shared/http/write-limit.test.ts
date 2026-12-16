// 작업 0590 (#835) 공개 쓰기 경로 반복 호출 제한 — 마지막 실행 시각이 간격 안이면 처리하지 않음
import { Hono } from "hono";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../env";
import { writeLimit } from "./write-limit";

const GAP = 60_000;
const NOW = new Date("2026-10-30T06:10:00Z");

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

/** 처리할 때마다 실행 시각을 남기는 작은 경로 */
function mini(opts: { last?: string | null; limited?: boolean } = {}) {
  let last = opts.last ?? null;
  const run = vi.fn(() => {
    last = new Date().toISOString();
  });
  const limit = writeLimit({ gapMs: GAP, lastRunAt: async () => last, ...(opts.limited ? { limited: (c) => c.json({ why: "recent-run" }, 200) } : {}) });
  const app = new Hono<{ Bindings: Env }>().post("/x", limit, (c) => {
    run();
    return c.text("처리");
  });
  return { run, post: () => app.request("/x", { method: "POST" }, {} as Env) };
}

describe("writeLimit", () => {
  it("짧은 간격 두 번 → 처리 한 번 · 두 번째는 429 + retry-after(남은 초 · 올림) · no-store", async () => {
    const t = mini();
    expect((await t.post()).status).toBe(200);
    vi.advanceTimersByTime(10_500);
    const res = await t.post();
    expect(t.run).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("50");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "잠시 뒤 다시" });
  });

  it("limited 를 넘기면 그 응답을 돌려줌", async () => {
    const t = mini({ limited: true });
    await t.post();
    const res = await t.post();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ why: "recent-run" });
    expect(t.run).toHaveBeenCalledTimes(1);
  });

  it("간격 직전에는 막고 · 간격이 지나면 다시 처리", async () => {
    const t = mini();
    await t.post();
    vi.advanceTimersByTime(GAP - 1);
    expect((await t.post()).status).toBe(429);
    vi.advanceTimersByTime(1);
    expect((await t.post()).status).toBe(200);
    expect(t.run).toHaveBeenCalledTimes(2);
  });

  it.each([null, "", "알 수 없음"])("마지막 실행 시각이 %j 이면 통과", async (last) => {
    const t = mini({ last });
    expect((await t.post()).status).toBe(200);
    expect(t.run).toHaveBeenCalledTimes(1);
  });
});
