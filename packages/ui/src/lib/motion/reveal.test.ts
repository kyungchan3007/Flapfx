// 작업 0442 — 나타나기 전 초점: 초점이 안에 있으면 시작하지 않고 · 움직이는 중에 들어오면 바로 끝
import { afterEach, describe, expect, it, vi } from "vitest";
import { revealUnlessFocused } from "./reveal";

const setup = (focusInside: boolean) => {
  const active = {};
  vi.stubGlobal("document", { activeElement: active });
  const root = Object.assign(new EventTarget(), { contains: (el: unknown) => focusInside && el === active }) as unknown as HTMLElement;
  const animations = [{ finish: vi.fn() }, { finish: vi.fn() }];
  const start = vi.fn(() => animations as unknown as Animation[]);
  return { root, animations, start };
};
afterEach(() => vi.unstubAllGlobals());

describe("revealUnlessFocused", () => {
  it("초점이 이미 안에 있으면 움직임을 만들지 않음", () => {
    const { root, start } = setup(true);
    revealUnlessFocused(root, start)();
    expect(start).not.toHaveBeenCalled();
  });
  it("초점이 없으면 움직임을 만들고 끝내지 않음(마우스 화면 모션 그대로)", () => {
    const { root, animations, start } = setup(false);
    revealUnlessFocused(root, start);
    expect(start).toHaveBeenCalledTimes(1);
    for (const a of animations) expect(a.finish).not.toHaveBeenCalled();
  });
  it("움직이는 중에 초점이 들어오면 모두 바로 끝 상태", () => {
    const { root, animations, start } = setup(false);
    revealUnlessFocused(root, start);
    root.dispatchEvent(new Event("focusin"));
    for (const a of animations) expect(a.finish).toHaveBeenCalledTimes(1);
  });
  it("정리하면 초점을 더 듣지 않음", () => {
    const { root, animations, start } = setup(false);
    revealUnlessFocused(root, start)();
    root.dispatchEvent(new Event("focusin"));
    for (const a of animations) expect(a.finish).not.toHaveBeenCalled();
  });
});
