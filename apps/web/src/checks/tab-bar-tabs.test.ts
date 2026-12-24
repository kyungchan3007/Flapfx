// 작업 0641 (#932) — 휴대폰 하단 탭 바의 다섯 칸과 켜진 칸 판정 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   builder 가 만들 것: apps/web/src/features/tab-bar/tabs.ts (순수 · React 없음)
//     export const TABS: { id, href, label }[] · export function activeTab(pathname: string): TabId | null
import { describe, expect, it } from "vitest";
import { TABS, activeTab } from "../features/tab-bar/tabs";

describe("TABS — 다섯 칸", () => {
  it("순서 · 주소 · 이름", () => {
    expect(TABS.map(({ id, href, label }) => ({ id, href, label }))).toEqual([
      { id: "home", href: "/", label: "홈" },
      { id: "rate", href: "/currencies/USD", label: "환율" },
      { id: "trip", href: "/flights", label: "여행" },
      { id: "prices", href: "/prices", label: "물가" },
      { id: "calc", href: "/calc", label: "직구" },
    ]);
  });
});

describe("activeTab — 켜진 칸", () => {
  it.each([
    ["/", "home"],
    ["/currencies", "rate"],
    ["/currencies/USD", "rate"],
    ["/currencies/JPY", "rate"],
    ["/flights", "trip"],
    ["/budget", "trip"],
    ["/budget/1000000", "trip"],
    ["/prices", "prices"],
    ["/prices/japan", "prices"],
    ["/calc", "calc"],
  ])("%s → %s", (path, id) => expect(activeTab(path)).toBe(id));

  it.each([
    ["/flights/", "trip"],
    ["/currencies/JPY/", "rate"],
    ["/calc/", "calc"],
    ["/prices/", "prices"],
  ])("끝 / 는 무시 — %s → %s", (path, id) => expect(activeTab(path)).toBe(id));

  it.each(["/about", "/updates", "/no-such-page", "/pricesx", "/flightsx", "/budgets", "/calculator", "/calc/foo", "/currenciesx"])("%s 는 켜진 칸 없음", (path) => expect(activeTab(path)).toBeNull());
});
