import { describe, expect, it, vi } from "vitest";
import { monitorStore } from "./store";

describe("감시 기록", () => {
  it("기존 기록에서 알림 상태를 읽고 회차 결과를 저장한다", async () => {
    const first = vi.fn().mockResolvedValue({ message: JSON.stringify({ state: { incident: "blank-screen", confirmed: true } }) });
    const run = vi.fn().mockResolvedValue({ success: true });
    const bind = vi.fn().mockReturnValue({ first, run });
    const prepare = vi.fn().mockReturnValue({ bind });
    const store = monitorStore({ prepare } as never);
    expect(await store.latest("mobile")).toEqual({ incident: "blank-screen", confirmed: true });
    await store.record("mobile", "2026-12-01T03:01:00Z", { incident: null, detail: "정상" }, { incident: null, confirmed: false }, 1500);
    expect(prepare).toHaveBeenCalledWith(expect.stringContaining("insert into fetch_runs"));
    expect(bind).toHaveBeenCalledWith("monitor:mobile", "2026-12-01T03:01:00Z", "2026-12-01T03:01:00Z", "ok", expect.stringContaining('"browserMs":1500'));
  });

  it("손상된 이전 기록은 안전하게 초기 상태로 읽는다", async () => {
    const db = { prepare: () => ({ bind: () => ({ first: async () => ({ message: "{broken" }) }) }) };
    expect(await monitorStore(db as never).latest("desktop")).toEqual({ incident: null, confirmed: false });
  });
});
