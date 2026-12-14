// 작업 0552 — 숫자 굴림 띠 글자는 검색 본문에 없음 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   작업 0556: 띠는 칸마다 요소 하나 · 글자는 CSS ::before 로 그려 DOM 글자가 아님 (줄마다 요소를 그리면 큰 값 스토리가 CI 15초 초과)
//   서버 HTML 의 글자에는 화면 읽기용 최종 값(roll-sr) · 쉼표 · 단위 · 앞 기호만 남음 (일반형 · 글자판형 모두)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RollingNumber } from "./rolling-number";

const board = { cols: 9, cell: "w-8 h-10", row: "h-10" };
const plain = () => renderToStaticMarkup(createElement(RollingNumber, { value: 242136, suffix: "원", slot: "big" }));
const boarded = () => renderToStaticMarkup(createElement(RollingNumber, { value: 242136, suffix: "원", slot: "big", board }));
const SR = /<span[^>]*data-testid="roll-sr"[^>]*>[^<]*<\/span>/;
// 화면 읽기용 최종 값을 빼고 태그를 지운 글자만
const text = (html: string) => html.replace(SR, "").replace(/<[^>]+>/g, "");

describe.each([
  ["일반형", plain],
  ["글자판형(board)", boarded],
])("RollingNumber 서버 HTML — %s", (_name, render) => {
  it("띠 칸에 0~9 숫자 글자가 없음 (쉼표 · 단위 · 앞 기호만 글자로 남음)", () => {
    expect(text(render())).not.toMatch(/[0-9]/);
  });
  it("띠는 칸마다 요소 하나 — 안이 비어 있고 줄 요소가 없음 (작업 0556)", () => {
    const html = render();
    const strips = [...html.matchAll(/<span[^>]*data-testid="roll-strip"[^>]*>(.*?)<\/span>/g)];
    expect(strips).toHaveLength(6); // 242,136 의 숫자 6자리
    for (const m of strips) expect(m[1], "띠 안").toBe("");
  });
  it("서버 HTML 의 요소 수가 줄 수에 비례하지 않음 (숫자 6자리 · 줄마다 요소 금지)", () => {
    const n = (render().match(/<span/g) ?? []).length;
    expect(n).toBeLessThanOrEqual(60);
  });
  it("화면 읽기용 최종 값(roll-sr) 은 그대로 남음 · data-final 도 같음", () => {
    const html = render();
    expect(html).toMatch(/data-testid="roll-sr"[^>]*>242,136원<\/span>/);
    expect(html).toContain('data-final="242,136원"');
  });
  it("단위 원 · 쉼표는 그대로 글자", () => {
    const t = text(render());
    expect(t).toContain("원");
    expect(t).toContain(",");
  });
});

describe("RollingNumber — 앞 기호", () => {
  it("앞 기호 $ 는 글자로 남고 숫자 글자는 없음", () => {
    const html = renderToStaticMarkup(createElement(RollingNumber, { value: 175, prefix: "$", slot: "usd" }));
    expect(text(html)).toBe("$");
    expect(html).toMatch(/data-testid="roll-sr"[^>]*>\$175<\/span>/);
  });
});
