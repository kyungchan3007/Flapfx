import { afterEach, describe, expect, it, vi } from "vitest";
import { runMonitor } from "./run";
import { probePage } from "./probe";
import { monitorStore } from "./store";
import { sendTelegram } from "./telegram";
import { captureEvidence } from "./evidence";

vi.mock("./probe", () => ({ probePage: vi.fn() }));
vi.mock("./store", () => ({ monitorStore: vi.fn() }));
vi.mock("./telegram", () => ({ sendTelegram: vi.fn() }));
vi.mock("./evidence", () => ({ captureEvidence: vi.fn() }));

const observed = (httpStatus: number | null, displayedFxDate = "2026-12-01") => ({
  observation: { httpStatus, rendered: httpStatus === 200, headingVisible: httpStatus === 200, displayedFxDate, collectedFxDate: null, dataReady: false },
  browserMs: 1200,
});

afterEach(() => { vi.useRealTimers(); vi.clearAllMocks(); });

describe("예약 후 감시 실행", () => {
  it("같은 회차에서 실패를 재확인하고 장애를 기록·알림한다", async () => {
    vi.useFakeTimers();
    const latest = vi.fn().mockResolvedValue({ incident: null, confirmed: false });
    const record = vi.fn().mockResolvedValue(undefined);
    vi.mocked(monitorStore).mockReturnValue({ latest, record });
    vi.mocked(probePage).mockResolvedValueOnce(observed(null)).mockResolvedValueOnce(observed(null)).mockResolvedValueOnce(observed(200));
    vi.mocked(sendTelegram).mockResolvedValue(undefined);
    vi.mocked(captureEvidence).mockResolvedValue(new Blob(["png"], { type: "image/png" }));
    const env = { DB: { prepare: () => ({ first: async () => ({ date: "2026-12-01" }) }) }, BROWSER: {}, TELEGRAM_BOT_TOKEN: "test", TELEGRAM_CHAT_ID: "123" } as never;
    const pending = runMonitor(env, false);
    await vi.runAllTimersAsync();
    await pending;
    expect(sendTelegram).toHaveBeenCalledTimes(1);
    expect(sendTelegram).toHaveBeenCalledWith(expect.objectContaining({ action: "failure", viewport: "desktop" }));
    expect(sendTelegram).toHaveBeenCalledWith(expect.objectContaining({ photo: expect.any(Blob) }));
    expect(record).toHaveBeenCalledWith("desktop", expect.any(String), expect.objectContaining({ incident: "unreachable" }), { incident: "unreachable", confirmed: true }, 1200);
    expect(record).toHaveBeenCalledWith("mobile", expect.any(String), expect.objectContaining({ incident: null }), { incident: null, confirmed: false }, 1200);
  });

  it("재빌드 요청 직후 화면 기준일이 늦으면 갱신을 기다린다", async () => {
    vi.useFakeTimers();
    const record = vi.fn().mockResolvedValue(undefined);
    vi.mocked(monitorStore).mockReturnValue({ latest: vi.fn().mockResolvedValue({ incident: null, confirmed: false }), record });
    vi.mocked(probePage).mockResolvedValueOnce(observed(200, "2026-11-28")).mockResolvedValueOnce(observed(200)).mockResolvedValueOnce(observed(200));
    const env = { DB: { prepare: () => ({ first: async () => ({ date: "2026-12-01" }) }) }, BROWSER: {}, TELEGRAM_BOT_TOKEN: "test", TELEGRAM_CHAT_ID: "123" } as never;
    const pending = runMonitor(env, true);
    await vi.runAllTimersAsync();
    await pending;
    expect(probePage).toHaveBeenCalledTimes(3);
    expect(sendTelegram).not.toHaveBeenCalled();
    expect(record).toHaveBeenCalledTimes(2);
  });
});
