// 작업 0456 PR B — 검색 목록 키보드(화살표 · 순환 · Enter) · 두 훅의 겹친 부분을 옮긴 것이라 동작은 지금 그대로
//   안에서 React 훅을 쓰지 않아 그대로 불러 확인 (화면 라이브러리 없음)
import { describe, expect, it, vi } from "vitest";
import { useListKeys as listKeys } from "./use-list-keys"; // 안에 React 훅이 없어 일반 함수처럼 부름

function press(key: string, { count = 3, active = -1 } = {}) {
  const setActive = vi.fn();
  const onEnter = vi.fn();
  const preventDefault = vi.fn();
  const onKey = listKeys({ count, active, setActive, onEnter });
  onKey({ key, preventDefault } as unknown as Parameters<typeof onKey>[0]);
  return { to: setActive.mock.calls.map((c) => c[0]), entered: onEnter.mock.calls.map((c) => c[0]), prevented: preventDefault.mock.calls.length };
}

describe("useListKeys", () => {
  it("아래 화살표: 처음 → 0 · 다음 줄 · 끝에서 처음으로", () => {
    expect(press("ArrowDown")).toEqual({ to: [0], entered: [], prevented: 1 });
    expect(press("ArrowDown", { active: 0 }).to).toEqual([1]);
    expect(press("ArrowDown", { active: 2 }).to).toEqual([0]);
  });

  it("위 화살표: 앞 줄 · 처음에서 끝으로 · 고른 줄이 없을 때는 지금 계산 그대로", () => {
    expect(press("ArrowUp", { active: 2 }).to).toEqual([1]);
    expect(press("ArrowUp", { active: 0 }).to).toEqual([2]);
    expect(press("ArrowUp").to).toEqual([1]); // (-1 - 1 + 3) % 3 — 옮기기 전과 같음
  });

  it("Enter: 고른 줄 · 고른 줄이 없으면 첫 줄", () => {
    expect(press("Enter", { active: 2 })).toEqual({ to: [], entered: [2], prevented: 1 });
    expect(press("Enter").entered).toEqual([0]);
    expect(press("Enter", { active: 9 }).entered).toEqual([0]);
  });

  it("목록이 비면 아무것도 하지 않음 (기본 동작도 막지 않음)", () => {
    for (const key of ["ArrowDown", "ArrowUp", "Enter"]) expect(press(key, { count: 0 })).toEqual({ to: [], entered: [], prevented: 0 });
  });

  it("그 밖의 키(Escape · 글자)는 건드리지 않음", () => {
    for (const key of ["Escape", "a", "Tab"]) expect(press(key)).toEqual({ to: [], entered: [], prevented: 0 });
  });
});
