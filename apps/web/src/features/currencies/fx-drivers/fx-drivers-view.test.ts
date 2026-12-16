// 작업 0536 (#737) — 환율과 함께 보는 지표: 15개월 축 · 카드 4장 값 · 발표 전 칸 · 지어내지 않음
import { describe, expect, it } from "vitest";
import { INPUT, MONTHS, NO_POINTS, RATES, TODAY } from "./fx-drivers.fixture";
import { type LinePlot, fxDriversView } from "./fx-drivers-view";

/** 카드 이름은 사용자 확인 전 — 바뀌면 여기만 */
const TITLES = ["한미 금리 차이", "경상수지", "외국인 증권투자", "물가상승률"];

const minus = (s: string | null | undefined) => (s ?? "").replace(/−/g, "-");
const view = (input: typeof INPUT = INPUT) => fxDriversView(input, RATES, TODAY);
const card = (id: string, input: typeof INPUT = INPUT) => view(input).cards.find((c) => c.id === id)!;
const without = (list: { period: string; value: number }[], ...periods: string[]) => list.filter((p) => !periods.includes(p.period));

describe("구역", () => {
  it("지난 15개월(이번 달까지) · 카드 4장 순서 · 이름", () => {
    const v = view();
    expect(v.failed).toBe(false);
    expect(v.months).toEqual(MONTHS);
    expect(v.cards.map((c) => c.id)).toEqual(["rate-gap", "current-account", "foreign-portfolio", "inflation"]);
    expect(v.cards.map((c) => c.title)).toEqual(TITLES);
    for (const c of v.cards) for (const s of c.series) expect(s.values, c.id).toHaveLength(15);
  });
  it("달이 바뀌면 축도 옮김 (해 넘어감)", () => {
    expect(fxDriversView(INPUT, RATES, "2027-01-01").months).toEqual([...MONTHS.slice(1), "2027-01"]);
  });
  it("지표를 받지 못하면(null) failed · 숫자 없음", () => {
    const v = fxDriversView(null, RATES, TODAY);
    expect(v.failed).toBe(true);
    expect(v.cards.every((c) => c.value === null)).toBe(true);
  });
  it("받은 값이 하나도 없으면 큰 숫자 · 값 칸이 모두 비어 있음", () => {
    const v = view(NO_POINTS);
    expect(v.cards).toHaveLength(4);
    for (const c of v.cards) {
      expect(c.value, c.id).toBeNull();
      expect(c.series.every((s) => s.values.every((x) => x === null)), c.id).toBe(true);
      expect(`${c.fact ?? ""}${(c.legend ?? []).join("")}`, c.id).not.toMatch(/\d+(\.\d+)?(%|억)/);
    }
  });
});

describe("한미 금리 차이", () => {
  it("큰 숫자 = 최근 달 (한국 − 미국) %p · 범례에 각 값", () => {
    const c = card("rate-gap");
    expect([minus(c.value), c.unit]).toEqual(["-0.75", "%p"]);
    expect(c.legend).toEqual(["한국 3%", "미국 3.75%"]);
    expect(c.series.map((s) => [s.name, s.values.at(-1)])).toEqual([["한국", 3], ["미국", 3.75]]);
  });
  it("미국 값이 두 달 늦으면 둘 다 있는 최근 달로 계산 · 범례도 같은 달 · 늦은 칸은 비움", () => {
    const c = card("rate-gap", { ...INPUT, usRate: without(INPUT.usRate, "2026-11", "2026-12") });
    expect(minus(c.value)).toBe("-1");
    expect(c.legend).toEqual(["한국 2.75%", "미국 3.75%"]);
    expect(c.series[1].values.slice(-3)).toEqual([3.75, null, null]);
    expect(c.series[0].values.slice(-3)).toEqual([2.75, 3, 3]);
  });
});

describe("경상수지", () => {
  it("백만 달러 → 억 달러 반올림 · 최근 발표 달 · 1년 전", () => {
    const c = card("current-account");
    expect([c.value, c.unit, c.fact]).toEqual(["120", "억 달러", "10월 · 1년 전 95억"]);
    expect(c.series[0].values.slice(0, 3)).toEqual([95, 88, 110]);
  });
  it("발표 전 달은 빈 칸 (0 으로 만들지 않음)", () => {
    expect(card("current-account").series[0].values.slice(-3)).toEqual([120, null, null]);
  });
  it("반올림 · 적자(음수) · 0", () => {
    const list = [{ period: "2026-08", value: 0 }, { period: "2026-09", value: -4847.7 }, { period: "2026-10", value: 61457.5 }];
    const c = card("current-account", { ...INPUT, currentAccount: list });
    expect(c.series[0].values.slice(-5)).toEqual([0, -48, 615, null, null]);
    expect(c.value).toBe("615");
  });
  it("1년 전 값을 받지 못했으면 그 숫자를 쓰지 않음", () => {
    const c = card("current-account", { ...INPUT, currentAccount: without(INPUT.currentAccount, "2025-10") });
    expect(c.value).toBe("120");
    expect(c.fact).toContain("10월");
    expect(c.fact).not.toMatch(/1년 전 -?\d/);
  });
});

describe("외국인 증권투자", () => {
  it("최근 발표 달 순투자 · 전달 값", () => {
    const c = card("foreign-portfolio");
    expect([c.value, c.unit, c.fact]).toEqual(["9", "억 달러", "10월 · 전달 12억"]);
    expect(c.series[0].values.slice(0, 3)).toEqual([-25, -12, 8]);
  });
  it("순매도는 음수 그대로", () => {
    const c = card("foreign-portfolio", { ...INPUT, foreignPortfolio: [{ period: "2026-09", value: -13809.4 }, { period: "2026-10", value: -17396.9 }] });
    expect(minus(c.value)).toBe("-174");
    expect(minus(c.fact)).toBe("10월 · 전달 -138억");
  });
  it("전달 값을 받지 못했으면 그 숫자를 쓰지 않음", () => {
    const c = card("foreign-portfolio", { ...INPUT, foreignPortfolio: without(INPUT.foreignPortfolio, "2026-09") });
    expect(c.fact).not.toMatch(/전달 -?\d/);
  });
});

describe("물가상승률", () => {
  it("전년 같은 달 지수 대비(%) · 큰 숫자는 한국 · 범례 한국 · 미국", () => {
    const c = card("inflation");
    expect([c.value, c.unit]).toEqual(["2.1", "%"]);
    expect(c.legend).toEqual(["한국 2.1%", "미국 2.7%"]);
    expect(c.series.map((s) => s.name)).toEqual(["한국", "미국"]);
    for (const x of c.series[0].values) expect(x).toBeCloseTo(2.1, 1);
  });
  it("12개월 전 지수가 없는 달은 빈 칸", () => {
    const c = card("inflation", { ...INPUT, krCpi: without(INPUT.krCpi, "2025-03") });
    const at = MONTHS.indexOf("2026-03");
    expect(c.series[0].values[at]).toBeNull();
    expect(c.series[0].values[at - 1]).toBeCloseTo(2.1, 1);
    expect(c.series[1].values[at]).toBeCloseTo(2.7, 1);
  });
});

describe("그래프 이름 (접근성)", () => {
  it("카드 이름과 최근 값이 들어감", () => {
    const labels = view().cards.map((c) => minus(c.label));
    expect(labels[0]).toMatch(/금리.*3%.*3\.75%/);
    expect(labels[1]).toMatch(/경상수지.*10월.*120억/);
    expect(labels[2]).toMatch(/외국인 증권투자.*10월.*9억/);
    expect(labels[3]).toMatch(/물가상승률.*2\.1%.*2\.7%/);
  });
});

describe("받지 못함 · 발표 전 · 값 없음 (trace 6번)", () => {
  const partial = (patch: Partial<Record<keyof typeof INPUT, null>>) => fxDriversView({ ...INPUT, ...patch }, RATES, TODAY);
  const cells = (v: ReturnType<typeof view>, head: string) => v.table.rows.map((r) => r.cells[v.table.heads.indexOf(head) - 1]);

  it("요청이 실패한 계열이 있는 카드만 missing · 숫자 없음", () => {
    const v = partial({ currentAccount: null });
    expect(v.failed).toBe(false);
    expect(v.cards.map((c) => c.missing)).toEqual([false, true, false, false]);
    expect(v.cards[1]).toMatchObject({ value: null, fact: "받지 못함" });
    expect(new Set(cells(v, "경상수지(억 달러)"))).toEqual(new Set(["받지 못함"]));
    expect(v.cards[2].value).toBe("9");
  });
  it("두 선 중 하나만 실패: 받은 쪽은 최근 값 · 차이는 내지 않음", () => {
    const c = partial({ usRate: null }).cards[0];
    expect(c).toMatchObject({ missing: true, value: null, legend: ["한국 3%", "미국 받지 못함"] });
    expect(c.tips.at(-1)!.rows.map((r) => r.text)).toEqual(["한국 3%", "미국 받지 못함"]);
  });
  it("발표 전은 받은 최신 달 뒤만 · 그 앞의 빈 칸은 값 없음", () => {
    const v = view({ ...INPUT, currentAccount: without(INPUT.currentAccount, "2026-03") });
    const column = cells(v, "경상수지(억 달러)");
    expect(column[MONTHS.indexOf("2026-03")]).toBe("값 없음");
    expect(column.slice(-2)).toEqual(["발표 전", "발표 전"]);
  });
});

describe("표기 — 받은 값 그대로 셋째 자리까지 · 끝 0 없음 (trace 5번)", () => {
  it("3.875% · 3% · 차이 -0.875", () => {
    const usRate = [...without(INPUT.usRate, "2026-12"), { period: "2026-12", value: 3.875 }];
    const c = card("rate-gap", { ...INPUT, usRate });
    expect(c.legend).toEqual(["한국 3%", "미국 3.875%"]);
    expect(minus(c.value)).toBe("-0.875");
  });
});

// 작업 0594 (A2) — 실제 자료 모양: 미국 2025-10 CPI 미발표 → 미국의 2026-10 전년 대비가 없음 · 두 나라를 다른 달로 나란히 두지 않음
describe("물가상승률 — 두 나라 모두 있는 최근 달", () => {
  const months = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}`);
  const at = (p: string) => Number(p.slice(0, 4)) * 12 + Number(p.slice(5, 7)) - 1;
  // 달마다 전년 대비가 다른 지수 — 어느 달 값을 골랐는지 숫자로 갈림
  const index = (to: string, step: number) => months(at("2024-10"), at(to)).map((period, i) => ({ period, value: 100 + step * i + (i * i) / 100 }));
  const krCpi = index("2026-11", 0.2);
  const usCpi = index("2026-10", 0.3).filter((p) => p.period !== "2025-10");
  const input = { ...INPUT, krCpi, usCpi };
  const yoy = (list: typeof krCpi, period: string) => {
    const of = (p: string) => list.find((x) => x.period === p)!.value;
    return Math.round((of(period) / of(months(at(period) - 12, at(period) - 12)[0]!) - 1) * 1000) / 10;
  };
  const shown = (v: number) => `${Number(v.toFixed(3))}%`;

  it("미국이 2026-09 까지면 큰 숫자 · 범례 모두 2026-09 의 값", () => {
    const c = card("inflation", input);
    expect(yoy(krCpi, "2026-09"), "자료 확인: 달마다 값이 달라야 함").not.toBe(yoy(krCpi, "2026-11"));
    expect(c.value).toBe(String(Number(yoy(krCpi, "2026-09").toFixed(3))));
    expect(c.legend).toEqual([`한국 ${shown(yoy(krCpi, "2026-09"))}`, `미국 ${shown(yoy(usCpi, "2026-09"))}`]);
  });
  // data 대조: 범례는 9월인데 그래프 끝 라벨이 11월이었음 — 끝 라벨도 범례와 같은 달 · 선과 값은 받은 달까지 그대로
  it("그래프 끝 라벨 · 끝 점도 2026-09 · 범례에는 달 표시 없음(작업 0595) · 선의 값은 지우지 않음", () => {
    const c = card("inflation", input);
    const lines = (c.plot as LinePlot).lines;
    const at = view(input).months.indexOf("2026-09");
    expect(lines.map((l) => l.end!.text)).toEqual([shown(yoy(krCpi, "2026-09")), shown(yoy(usCpi, "2026-09"))]);
    for (const l of lines) expect([l.end!.x, l.end!.y]).toEqual([l.at[at]!.x, l.at[at]!.y]);
    expect("month" in c && c.month).toBeFalsy();
    expect((c.legend ?? []).join(" ")).not.toContain("월");
    expect(c.series[0]!.values[view(input).months.indexOf("2026-11")]).toBe(yoy(krCpi, "2026-11"));
  });
  it("그래프 aria label 에 그 달 — 두 선 카드 모두 · 한쪽을 못 받았으면 달 없음", () => {
    expect(card("inflation", input).label).toMatch(/\(9월\)$/);
    expect(card("rate-gap", { ...input, usRate: without(INPUT.usRate, "2026-11", "2026-12") }).label).toMatch(/\(10월\)$/);
    expect(card("inflation", { ...input, usCpi: null as never }).label).not.toMatch(/\(\d+월\)/);
  });
  it("같은 달까지 받았으면 그 마지막 달", () => {
    const c = card("inflation", { ...input, usCpi: index("2026-11", 0.3) });
    expect(c.legend).toEqual([`한국 ${shown(yoy(krCpi, "2026-11"))}`, `미국 ${shown(yoy(index("2026-11", 0.3), "2026-11"))}`]);
  });
  it("미국을 못 받았으면 한국은 받은 최근 값 · 미국은 '받지 못함'", () => {
    const c = card("inflation", { ...input, usCpi: null as never });
    expect(c.value).toBe(String(Number(yoy(krCpi, "2026-11").toFixed(3))));
    expect(c.legend).toEqual([`한국 ${shown(yoy(krCpi, "2026-11"))}`, "미국 받지 못함"]);
  });
});

// 작업 0595 덧붙임: 기준 달(두 나라 모두 값이 있는 2026-09) 뒤로 이어지는 선은 따로 그리고 기준 달을 표시
describe("물가상승률 — 기준 달 뒤 점선 · 기준 달 표시", () => {
  const rows = (rates: number[]) => {
    const values = Array.from({ length: 12 }, () => 100);
    for (const [i, r] of rates.entries()) values.push(values[i]! * (1 + r / 100));
    return values.map((value, i) => ({ period: new Date(Date.UTC(2024, 9 + i, 1)).toISOString().slice(0, 7), value }));
  };
  const flat = Array.from({ length: 12 }, () => 2);
  const plot = (kr: number[], us: number[]) =>
    fxDriversView({ ...INPUT, krCpi: rows(kr), usCpi: rows(us) }, RATES, TODAY).cards.find((c) => c.id === "inflation")!.plot as LinePlot;
  const points = (d: string) => d.slice(1).split(/[ML]/);

  it("한국이 두 달 더 나오면 기준 달 9월 · 실선은 기준 달까지 · 점선은 기준 달 점부터 끝까지", () => {
    const p = plot([...flat, 2.8, 2.7], flat);
    const [kr, us] = p.lines;
    expect(p.mark).toEqual({ x: us!.end!.x, text: "9월" });
    const solid = points(kr!.path);
    const later = points(kr!.later!);
    expect(solid.at(-1)).toBe(`${p.mark!.x},${kr!.end!.y}`);
    expect(later[0]).toBe(solid.at(-1));
    expect(later).toHaveLength(3);
    expect(us!.later).toBeFalsy();
  });

  it("두 나라가 같은 달에 끝나면 표시 · 점선 없음", () => {
    const p = plot(flat, flat);
    expect(p.mark).toBeUndefined();
    for (const l of p.lines) expect(l.later).toBeFalsy();
  });
});
