// 작업 0520 — GET /ga4 의 errors 칸: 예전 응답 호환 · 모양 검사
import { describe, expect, it } from "vitest";
import { Ga4Report } from "./ga4";

const old = { daily: [], sources: [], pages: [] };
const errors = {
  from: "2026-11-10",
  to: "2026-12-07",
  days: [{ day: "2026-12-07", count: 3 }],
  messages: [{ kind: "error", text: "x is not a function", count: 2 }],
  paths: [{ path: "/calc", count: 3 }],
  yesterday: { day: "2026-12-07", count: 3, top: "x is not a function" },
};

describe("Ga4Report.errors", () => {
  it("errors 가 없거나 null 인 예전 응답도 읽힘", () => {
    expect(Ga4Report.parse(old).errors).toBeNull();
    expect(Ga4Report.parse({ ...old, errors: null }).errors).toBeNull();
  });
  it("받은 값 그대로 · 문구 미등록(messages null) · 오류 0건", () => {
    expect(Ga4Report.parse({ ...old, errors }).errors).toEqual(errors);
    expect(Ga4Report.parse({ ...old, errors: { ...errors, messages: null, yesterday: { day: "2026-12-07", count: 3, top: null } } }).errors?.messages).toBeNull();
    const none = { ...errors, days: [], messages: [], paths: [], yesterday: { day: "2026-12-07", count: 0, top: null } };
    expect(Ga4Report.parse({ ...old, errors: none }).errors).toEqual(none);
  });
  it("음수 · 소수 · 날짜 아닌 값은 거부", () => {
    for (const bad of [{ ...errors, days: [{ day: "2026-12-07", count: -1 }] }, { ...errors, paths: [{ path: "/", count: 1.5 }] }, { ...errors, from: "어제" }]) {
      expect(Ga4Report.safeParse({ ...old, errors: bad }).success).toBe(false);
    }
  });
});
