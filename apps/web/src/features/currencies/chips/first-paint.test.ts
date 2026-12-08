// 저장된 칩 첫 그림 깜빡임 없음 (작업 0231) — e2e currency-chips 에서 옮김 (작업 0510)
//   머리 스크립트가 저장이 있을 때만 <html data-recent-chips> 를 달고 · 서버 첫 HTML 은 준비 표시(data-ready)가 없어 CSS 가 칩 줄을 숨긴 채 시작함
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CurrencyChips } from "./currency-chips";
import { RECENT_KEY, recentMarkScript } from "./recent-chips";

vi.mock("next/navigation", () => ({ usePathname: () => "/currencies/GBP", useRouter: () => ({ push: () => {}, replace: () => {}, prefetch: () => {} }) }));

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

/** 머리 스크립트를 가짜 저장 · 문서로 실행해 html 에 붙은 속성 이름을 돌려줌 */
function marks(saved: string | null | "읽기 실패"): string[] {
  const attrs: string[] = [];
  const storage = {
    getItem: (key: string) => {
      if (saved === "읽기 실패") throw new Error("저장소를 쓸 수 없음");
      return key === RECENT_KEY ? saved : null;
    },
  };
  new Function("localStorage", "document", recentMarkScript())(storage, { documentElement: { setAttribute: (name: string) => attrs.push(name) } });
  return attrs;
}

describe("머리 스크립트 — 저장이 있을 때만 표시", () => {
  it("저장이 있으면 html 에 data-recent-chips", () => {
    expect(marks('["GBP","SGD"]')).toEqual(["data-recent-chips"]);
  });
  it("처음 방문(저장 없음 · 빈 목록 · 저장소를 못 씀)은 표시 없음", () => {
    expect(marks(null)).toEqual([]);
    expect(marks("[]")).toEqual([]);
    expect(marks("읽기 실패")).toEqual([]);
  });
  it("통화 화면 layout 이 이 스크립트를 문서에 넣음", () => {
    expect(source("../../../app/currencies/layout.tsx")).toContain("recentMarkScript()");
  });
});

describe("서버 첫 HTML — 숨긴 채 시작", () => {
  const html = renderToStaticMarkup(createElement(CurrencyChips, { codes: ["USD", "JPY", "EUR", "THB", "GBP"] }));

  it("칩 줄은 있고 준비 표시(data-ready)는 없음 · 칩은 저장을 읽기 전 기본 줄", () => {
    expect(html).toContain('data-testid="currency-chips"');
    expect(html).not.toContain("data-ready");
    expect([...html.matchAll(/data-code="([A-Z]{3})"/g)].map((m) => m[1])).toEqual(["GBP", "JPY", "USD", "EUR", "THB"]);
  });
  it("표시가 있고 준비 전이면 CSS 가 칩 줄을 숨김 · 4초 안전장치", () => {
    const rule = source("../../../app/globals.css").match(/html\[data-recent-chips\] \[data-testid="currency-chips"\]:not\(\[data-ready\]\) \{[^}]*\}/)?.[0] ?? "";
    expect(rule).toContain("visibility: hidden");
    expect(rule).toContain("chips-release 0s linear 4s forwards");
  });
});
