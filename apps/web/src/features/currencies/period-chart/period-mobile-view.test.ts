// 작업 0517 — 640 미만(휴대폰) 흐름 칸의 값 계산 (숫자는 받은 일별 값에서만)
import { describe, expect, it } from "vitest";
import { PLOT_BOX, periodMobileView } from "./period-mobile-view";

const day = (date: string, baseRate: number) => ({ date, baseRate });
const usd = [day("2025-12-08", 1400), day("2026-03-01", 1500.55), day("2026-06-01", 1380), day("2026-12-08", 1450.34)];
const view = (shown: { date: string; baseRate: number }[], label = "1년", unit = 1) => periodMobileView(shown, label, unit, "원 / 1달러")!;

describe("periodMobileView", () => {
  it("단위 글 · 처음과 끝 날짜 · 지금 값", () => {
    const v = view(usd);
    expect(v.caption).toBe("원 / 1달러 · 일별 매매기준율");
    expect([v.from, v.to]).toEqual(["25.12.08", "26.12.08"]);
    expect(v.now).toEqual({ date: "12-08", value: "1,450.3원" });
  });
  it("최고 · 평균 · 최저 세 줄 (원 없음)", () => {
    expect(view(usd).stats).toEqual([
      { id: "max", name: "최고", value: "1,500.6" },
      { id: "avg", name: "평균", value: "1,432.7" },
      { id: "min", name: "최저", value: "1,380" },
    ]);
  });
  it("100 단위 통화도 값 글에 단위를 다시 붙이지 않음", () => {
    const v = view([day("2026-11-08", 965.51), day("2026-12-08", 820.1)], "1개월", 100);
    expect(v.now.value).toBe("820.1원");
    expect(v.stats.map((s) => s.value)).toEqual(["965.51", "892.81", "820.1"]);
  });
  it("오름 ▲ · 내림 ▼ · 거의 그대로는 기호 없음 · 기간 이름이 들어감", () => {
    expect(view(usd).change).toEqual({ kind: "up", text: "▲ 1년 처음보다 +3.6%" });
    expect(view([day("2026-09-08", 1000), day("2026-12-08", 865)], "3개월").change).toEqual({ kind: "down", text: "▼ 3개월 처음보다 -13.5%" });
    expect(view([day("2026-11-08", 1000), day("2026-12-08", 1000.4)], "1개월").change).toEqual({ kind: "flat", text: "1개월 처음보다 거의 그대로" });
  });
  it("점 · 평균선 자리는 0~100 상자 안 · 위아래 8% 비움", () => {
    const v = view(usd);
    expect(PLOT_BOX).toEqual({ width: 100, height: 100 });
    expect(v.dots.max!.y).toBe(8);
    expect(v.dots.min!.y).toBe(92);
    expect(v.dots.now.x).toBe(100);
    expect(v.dots.min!.x).toBeGreaterThan(v.dots.max!.x);
    expect(v.avgY).toBeGreaterThan(8);
    expect(v.avgY).toBeLessThan(92);
    expect(v.path.startsWith("M0,")).toBe(true);
    expect(v.area).not.toBe("");
  });
  it("최고 = 최저 같은 날이면 점은 빼고 글 세 줄은 그대로", () => {
    const v = view([day("2026-12-07", 1400), day("2026-12-08", 1400)]);
    expect(v.dots.max).toBeNull();
    expect(v.dots.min).toBeNull();
    expect(v.stats.map((s) => s.value)).toEqual(["1,400", "1,400", "1,400"]);
  });
  it("하루뿐이면 변화 글 없음 · 기록이 없으면 null", () => {
    expect(view([day("2026-12-08", 1400)]).change).toBeNull();
    expect(periodMobileView([], "1년", 1, "원 / 1달러")).toBeNull();
  });
});
