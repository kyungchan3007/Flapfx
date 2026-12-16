// 작업 0589 (#835) 통화 연타 → 저장 한 번 · 이동 한 번 · 마지막 통화
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCurrencyPick } from "./use-currency-pick";

const push = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/currencies/USD", useRouter: () => ({ push }) }));
let reduce = false;
vi.mock("motion/react", () => ({ useReducedMotion: () => reduce }));

const CODES = ["USD", "JPY", "EUR", "THB", "GBP"];

/** 훅을 한 번 그려 pick 을 받음 */
function hook() {
  const commit = vi.fn();
  let got: ReturnType<typeof useCurrencyPick> | undefined;
  const Probe = () => {
    got = useCurrencyPick(CODES, commit);
    return null;
  };
  renderToStaticMarkup(createElement(Probe));
  return { pick: got!.pick, commit };
}
const settle = () => vi.advanceTimersByTimeAsync(2000);

beforeEach(() => {
  vi.useFakeTimers();
  push.mockClear();
  reduce = false;
  vi.stubGlobal("document", { querySelector: () => null }); // 올라갈 자리 없음 → 스크롤 없이 진행
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("통화 고르기 연타", () => {
  it("다섯 번 빠르게 → 저장 한 번 · 이동 한 번 · 마지막 통화", async () => {
    const h = hook();
    for (const code of ["JPY", "EUR", "THB", "JPY", "GBP"]) void h.pick(code);
    await settle();
    expect(h.commit.mock.calls).toEqual([[CODES, "USD", "GBP"]]);
    expect(push.mock.calls).toEqual([["/currencies/GBP", { scroll: false }]]);
  });

  // 사람이 누르는 간격(약 100ms) — 같은 틱에 몰아 부르는 것만으로는 못 잡음 (PR #837 리뷰)
  it.each([false, true])("스크롤 없이 100ms 간격 세 번 (움직임 줄이기 %s) → 저장 · 이동 한 번 · 마지막 통화", async (less) => {
    reduce = less;
    const h = hook();
    for (const code of ["JPY", "EUR", "THB"]) {
      void h.pick(code);
      await vi.advanceTimersByTimeAsync(100);
    }
    await settle();
    expect(h.commit.mock.calls).toEqual([[CODES, "USD", "THB"]]);
    expect(push.mock.calls).toEqual([["/currencies/THB", { scroll: false }]]);
  });

  it("고르는 중에 지금 통화를 다시 누르면 앞 누름을 끊음 → 저장 · 이동 없음", async () => {
    const h = hook();
    void h.pick("EUR");
    void h.pick("USD");
    await settle();
    expect(h.commit).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("진행 중인 흐름이 없을 때 지금 통화를 누르면 아무 일 없음", async () => {
    const h = hook();
    void h.pick("USD");
    await settle();
    expect(h.commit).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("끝난 뒤에 다시 고르면 다시 저장 · 이동", async () => {
    const h = hook();
    void h.pick("JPY");
    await settle();
    void h.pick("EUR");
    await settle();
    expect(h.commit).toHaveBeenCalledTimes(2);
    expect(push).toHaveBeenLastCalledWith("/currencies/EUR", { scroll: false });
  });
});
