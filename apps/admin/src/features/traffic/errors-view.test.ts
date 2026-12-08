// 작업 0520 — 어드민 오류 탭의 표 칸: 받지 못함 · 오류 없음 · 문구 미등록을 구분
import type { Ga4Report } from "@hav/shared/ga4";
import { describe, expect, it } from "vitest";
import { errorsView } from "./errors-view";

type Errors = NonNullable<Ga4Report["errors"]>;
const data = (o: Partial<Errors> = {}): Errors => ({
  from: "2026-11-10",
  to: "2026-12-07",
  days: [{ day: "2026-12-05", count: 1 }, { day: "2026-12-07", count: 1234 }],
  messages: [{ kind: "error", text: "a", count: 3 }, { kind: "rejection", text: "b", count: 2 }, { kind: "screen", text: "c", count: 1 }, { kind: "", text: "d", count: 1 }],
  paths: [{ path: "/calc", count: 1235 }],
  yesterday: { day: "2026-12-07", count: 1234, top: "a" },
  ...o,
});

describe("errorsView", () => {
  it("자료가 없으면 받지 못함", () => {
    expect(errorsView(null)).toEqual({ state: "missing" });
  });
  it("오류가 없으면 기간과 함께 없음", () => {
    expect(errorsView(data({ days: [], messages: [], paths: [], yesterday: { day: "2026-12-07", count: 0, top: null } }))).toEqual({ state: "none", period: "2026-11-10 ~ 2026-12-07" });
  });
  it("날짜는 최근 날부터 · 숫자는 쉼표 · 종류는 한국어", () => {
    const v = errorsView(data());
    if (v.state !== "ok") throw new Error(v.state);
    expect(v.period).toBe("2026-11-10 ~ 2026-12-07");
    expect(v.days).toEqual([{ day: "2026-12-07", countText: "1,234" }, { day: "2026-12-05", countText: "1" }]);
    expect(v.messages?.map((x) => x.kindLabel)).toEqual(["화면 코드 오류", "처리 안 된 Promise 거부", "오류 화면", "알 수 없음"]);
    expect(v.messages?.[0]).toMatchObject({ text: "a", countText: "3" });
    expect(v.paths).toEqual([{ path: "/calc", countText: "1,235" }]);
  });
  it("문구 미등록(null)과 문구 0건([])은 다름", () => {
    const unregistered = errorsView(data({ messages: null }));
    const empty = errorsView(data({ messages: [] }));
    expect(unregistered.state === "ok" && unregistered.messages).toBeNull();
    expect(empty.state === "ok" && empty.messages).toEqual([]);
  });
});
