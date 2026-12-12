// 작업 0552 — 숫자 굴림 띠 글자는 검색 본문에 없음 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   띠 한 줄 = 빈 span + data-d(숫자) · 글자는 CSS ::before content: attr(data-d) 로 그려 DOM 글자가 아님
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
  it("띠 한 줄마다 data-d 에 숫자 0~9 가 들어 있고 span 안은 비어 있음", () => {
    const html = render();
    const ds = [...html.matchAll(/<span[^>]*\sdata-d="(\d)"[^>]*><\/span>/g)].map((m) => m[1]);
    expect(ds.length).toBeGreaterThanOrEqual(60); // 숫자 6자리 × 여러 벌(0~9 띠)
    expect(new Set(ds)).toEqual(new Set("0123456789".split("")));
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
