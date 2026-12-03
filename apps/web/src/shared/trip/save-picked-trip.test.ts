// 작업 0456 PR B — 고른 여행지 저장 · 알림 (use-pick-trip · use-trip-switcher 의 겹친 부분 · 옮기기만)
import { PICK_EVENT, readPicked, writePicked } from "@hav/shared/travel";
import { afterEach, describe, expect, it, vi } from "vitest";
import { savePickedTrip } from "./save-picked-trip";

function memory(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, String(v)), removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), key: () => null, length: 0 } as Storage;
}
function stubWindow(storage: () => Storage) {
  const events: CustomEvent[] = [];
  const win = { dispatchEvent: (e: CustomEvent) => (events.push(e), true) };
  Object.defineProperty(win, "localStorage", { get: storage });
  vi.stubGlobal("window", win);
  return events;
}
const hit = { country: "JPN", city: "도쿄" } as Parameters<typeof savePickedTrip>[0];

afterEach(() => vi.unstubAllGlobals());

describe("savePickedTrip", () => {
  it("저장하고 PICK_EVENT 로 알림 · 처음이면 예산 0", () => {
    const storage = memory();
    const events = stubWindow(() => storage);
    savePickedTrip(hit);
    const trip = { v: 1, country: "JPN", city: "도쿄", budget: 0 };
    expect(readPicked(storage)).toEqual(trip);
    expect(events.map((e) => [e.type, e.detail])).toEqual([[PICK_EVENT, trip]]);
  });

  it("인트로에서 고른 예산을 이어 씀", () => {
    const storage = memory();
    writePicked(storage, { v: 1, country: "THA", city: "방콕", budget: 800000 });
    stubWindow(() => storage);
    savePickedTrip(hit);
    expect(readPicked(storage)?.budget).toBe(800000);
    expect(readPicked(storage)?.city).toBe("도쿄");
  });

  it("localStorage 를 여는 것이 막혀도 죽지 않고 알림은 감", () => {
    const events = stubWindow(() => {
      throw new Error("SecurityError");
    });
    expect(() => savePickedTrip(hit)).not.toThrow();
    expect(events).toHaveLength(1);
    expect(events[0].detail.budget).toBe(0);
  });

  it("저장이 실패해도(가득 참) 죽지 않고 알림은 감", () => {
    const storage = { ...memory(), setItem: () => { throw new Error("QuotaExceededError"); } } as Storage;
    const events = stubWindow(() => storage);
    expect(() => savePickedTrip(hit)).not.toThrow();
    expect(events).toHaveLength(1);
  });
});
