// 작업 0407 — 오류 화면 안내판 공통 부품 FlapBoard (운영 사이트 404 · 오류 · 어드민 404 가 같이 씀) (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   ※ 같은 이름의 옛 부품 data/flap-board.tsx(글자판 · rows)와는 다른 부품 — 위치 feedback/flap-board.tsx
//
// builder 가 만들 것 — packages/ui/src/components/feedback/flap-board.tsx
//   export function FlapBoard(p: { chars: string[]; className?: string }): JSX
//     - 루트 data-testid="notice-board" · aria-hidden="true" (읽는 도구에는 숨김 — 제목이 뜻을 전함)
//     - 칸 하나 = data-testid="notice-board-cell" · 글자 하나(chars 순서 그대로) · 칸 수 = chars 길이
//     - 서버에서 그려도 되는 부품(훅 · 브라우저 전용 값 없음) · 글자는 처음부터 최종 글자(넘어가는 모양은 CSS 애니메이션이라 글이 바뀌지 않음)
//     - 처음 한 번만 넘어감: 칸마다 지연이 다름(--hav-board-delay 또는 animation-delay 인라인 값이 칸마다 오름차순) — 값 이름은 구현이 정함, "칸마다 다름 · 올라감"만 약속
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FlapBoard } from "./flap-board";

const html = (chars: string[]) => renderToStaticMarkup(createElement(FlapBoard, { chars }));
const cells = (h: string) => [...h.matchAll(/<[^>]*data-testid="notice-board-cell"[^>]*>([\s\S]*?)<\/(?:div|span|li)>/g)];

describe("FlapBoard (오류 화면 안내판)", () => {
  it("루트는 notice-board · aria-hidden=true", () => {
    const h = html(["4", "0", "4"]);
    expect(h).toContain('data-testid="notice-board"');
    expect(h).toMatch(/data-testid="notice-board"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-testid="notice-board"/);
  });

  it("칸 수 = 글자 수 · 순서 그대로 (4 0 4 · 오 류)", () => {
    for (const chars of [["4", "0", "4"], ["오", "류"]]) {
      const c = cells(html(chars));
      expect(c.length).toBe(chars.length);
      expect(c.map((m) => m[1].replace(/<[^>]+>/g, "").trim())).toEqual(chars);
    }
  });

  it("글자 배열이 비면 칸 없음 · 'undefined' 같은 글이 새지 않음", () => {
    const h = html([]);
    expect(cells(h).length).toBe(0);
    expect(h).not.toContain("undefined");
  });

  it("칸마다 시작 지연이 다르고 앞 칸 → 뒤 칸 순서로 늘어남(처음 한 번 차례로 넘어감)", () => {
    const h = html(["4", "0", "4"]);
    const tags = [...h.matchAll(/<[^>]*data-testid="notice-board-cell"[^>]*>/g)].map((m) => m[0]);
    const delays = tags.map((t) => Number((t.match(/delay[^:;"]*:\s*(-?[\d.]+)m?s/) ?? [])[1]));
    expect(delays.every((d) => Number.isFinite(d))).toBe(true);
    expect(delays[1]).toBeGreaterThan(delays[0]);
    expect(delays[2]).toBeGreaterThan(delays[1]);
  });

  it("글은 글자 그대로 — HTML 조각이 와도 태그가 되지 않음", () => {
    const h = html(["<b>"]);
    expect(h).not.toContain("<b>");
    expect(h).toContain("&lt;b&gt;");
  });
});
