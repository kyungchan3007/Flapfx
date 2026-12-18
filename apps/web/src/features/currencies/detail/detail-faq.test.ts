// 작업 0619 — 판단 기간은 신호 응답의 rule.windowDays 를 씀 (90 을 글에 박지 않음)
import { describe, expect, it } from "vitest";
import { detailFaq } from "./detail-faq";

type Input = Parameters<typeof detailFaq>[0];

describe("detailFaq — 판단 기간", () => {
  const rate = { currency: "USD", baseRate: 1326.1, unit: 1, date: "2026-12-03", source: "koreaexim" } as unknown as Input["rate"];
  const input = (signal: Input["signal"]): Input => ({ code: "USD", rate, signal, history: { ok: false } });

  it("신호의 기간이 첫 답에 그대로", () => {
    const signal = { ok: true, data: { signal: "cheap", rule: { windowDays: 60 } } } as unknown as Input["signal"];
    const first = detailFaq(input(signal)).items[0];
    expect(first.answer?.verdict).toBe("최근 60일 중 싼 편입니다.");
    expect(first.a).toMatch(/^네, 최근 60일 중에는 싼 편입니다\./);
  });
  it("신호를 못 받으면 기간 · 결론을 쓰지 않음", () => {
    const first = detailFaq(input({ ok: false })).items[0];
    expect(first.answer?.verdict).toBeNull();
    expect(first.a).not.toMatch(/최근|편입니다/);
  });
});
