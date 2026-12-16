// 환율과 함께 보는 지표 (작업 0536 · #737) — 폭별 넘침 · 말풍선 · 키보드 달 이동 · 높이 그대로 · 자료 없음 · 발표 전 · 접근성
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { BrowseLayout } from "@/features/currencies/browse/browse-layout";
import { CurrencyDetail } from "@/features/currencies/detail/currency-detail";
import { FxDrivers } from "@/features/currencies/fx-drivers/fx-drivers";
import { fxDriversView } from "@/features/currencies/fx-drivers/fx-drivers-view";
import { INPUT, NO_POINTS, RATES, TODAY } from "@/features/currencies/fx-drivers/fx-drivers.fixture";
import { changes, detailOf, latestAll, signalList } from "../_fixtures/currencies";
import { colorIn } from "../_play/color";
import { byId, lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { onPath } from "./page";

/** 카드 이름은 사용자 확인 전 — 바뀌면 여기만 */
const TITLES = ["한미 금리 차이", "경상수지", "외국인 증권투자", "물가상승률"];
const COPY = ["환율과 함께 보는 지표", "같은 달 원/달러와 함께 봅니다.", "한국은행 ECOS · 원인 단정 아님"];
const FAILED = "지표를 받지 못했습니다";

/** 계열 하나(미국 금리) · 막대 계열 하나(경상수지)의 요청이 실패 */
const PARTIAL = { ...INPUT, usRate: null, currentAccount: null };
const VIEWS = {
  full: fxDriversView(INPUT, RATES, TODAY),
  empty: fxDriversView(NO_POINTS, RATES, TODAY),
  failed: fxDriversView(null, RATES, TODAY),
  partial: fxDriversView(PARTIAL, RATES, TODAY),
};

/** 자료를 바꿔 가며 구역 높이와 아래 줄의 자리를 잼 */
function Switchable() {
  const [kind, setKind] = useState<keyof typeof VIEWS>("full");
  return (
    <div>
      {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((k) => (
        <button key={k} type="button" data-testid={`show-${k}`} onClick={() => setKind(k)}>
          {k}
        </button>
      ))}
      <FxDrivers view={VIEWS[kind]} />
      <p data-testid="below">아래 줄</p>
    </div>
  );
}

const meta = { title: "운영/currencies/함께 보는 지표", globals: at(1280), render: () => <Switchable /> } satisfies Meta;
export default meta;
type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const section = () => byId(document.body, "fx-drivers");
/** 상자 밖으로 나간 요소 — 화면에서 숨긴 값 표는 뺌 */
const spill = (box: Element) => {
  const b = rect(box);
  return [...box.querySelectorAll<HTMLElement>("*")]
    .filter((e) => !e.closest("table") && e.checkVisibility() && rect(e).width > 1)
    .filter((e) => rect(e).left < b.left - 1 || rect(e).right > b.right + 1)
    .map((e) => `${e.tagName.toLowerCase()}.${e.getAttribute("class") ?? ""} ${(e.textContent ?? "").trim().slice(0, 20)}`);
};
const all = (id: string, root: Element = section()) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)];
const card = (id: string) => section().querySelector<HTMLElement>(`[data-testid="fx-card"][data-card="${id}"]`)!;
const shown = (id: string) => all(id).filter((e) => e.checkVisibility({ visibilityProperty: true }));
/** 592 미만 — 막대 카드는 세로 그래프가 없어 말풍선 · 초점도 없음 */
const narrow = () => window.innerWidth < 592;
const tips = () => shown("fx-tip").map((t) => t.textContent ?? "");
const monthOf = (text: string) => text.match(/\d{2}년 \d{1,2}월/)?.[0] ?? "";
/** 네 카드 말풍선이 같은 달인지 보고 그 달을 돌려줌 */
async function sameMonth(count = narrow() ? 2 : 4) {
  await waitFor(() => expect(tips()).toHaveLength(count));
  const months = tips().map(monthOf);
  await expect(new Set(months).size).toBe(1);
  await expect(months[0]).not.toBe("");
  return months[0];
}
const size = () => ({ height: Math.round(rect(section()).height), below: Math.round(rect(byId(document.body, "below")).top + window.scrollY) });

const fits: Play = async () => {
  await expect(all("fx-card")).toHaveLength(4);
  for (const [i, c] of all("fx-card").entries()) {
    await expect(c.textContent).toContain(TITLES[i]);
    await expect(spill(c), TITLES[i]).toEqual([]);
  }
  for (const text of COPY) await expect(section().textContent).toContain(text);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(spill(section())).toEqual([]);
  // 작업 0596: 막대 카드의 세로 그래프에는 "발표 전" 이 없음 (휴대폰 줄 목록의 마지막 안내만 남음)
  for (const id of ["current-account", "foreign-portfolio"]) {
    for (const plot of all("fx-plot", card(id))) await expect(plot.textContent, id).not.toContain("발표 전");
  }
};

/** 제목 · 설명 · 꼬리 줄 · 카드 이름 · 한 줄 · 범례가 한 줄 */
const oneLine: Play = async (context) => {
  await fits(context);
  const leaf = (text: string) => [...section().querySelectorAll<HTMLElement>("*")].find((e) => !e.closest("table") && e.textContent?.trim() === text && ![...e.children].some((c) => c.textContent?.trim() === text))!;
  for (const text of [...COPY, ...TITLES, "10월 · 1년 전 95억", "10월 · 전달 12억", "한국 3%", "미국 3.75%", "한국 2.1%", "미국 2.7%"]) {
    await expect(leaf(text), text).toBeTruthy();
    await expect(lines(leaf(text)), text).toBe(1);
  }
};

export const W270: Story = { name: "270 — 넘침 없음 · 문구 한 줄", globals: at(270), play: oneLine };
export const W320: Story = { name: "320 — 넘침 없음 · 문구 한 줄", globals: at(320), play: oneLine };
export const W390: Story = { name: "390 — 넘침 없음 · 문구 한 줄", globals: at(390), play: oneLine };
export const W640: Story = { name: "640 — 넘침 없음", ...custom(640), play: fits };
export const W1440: Story = { name: "1440 — 넘침 없음", ...custom(1440), play: fits };

export const Values: Story = {
  name: "큰 숫자 · 막대 카드는 발표한 달까지만 · 선 카드 축은 그대로",
  play: async () => {
    await expect(card("rate-gap").textContent).toMatch(/[-−]0\.75\s*%p/);
    await expect(card("current-account").textContent).toMatch(/120\s*억 달러/);
    await expect(card("foreign-portfolio").textContent).toContain("10월 · 전달 12억");
    await expect(card("inflation").textContent).toMatch(/2\.1\s*%/);
    for (const id of ["current-account", "foreign-portfolio"]) {
      await expect(all("fx-bar", card(id)), id).toHaveLength(13);
      await expect(card(id).querySelectorAll(".fxd-slot"), id).toHaveLength(13);
      await expect([...card(id).querySelectorAll(".fxd-axis span")].map((e) => e.textContent), id).toEqual(["25.10", "26.10"]);
    }
    for (const id of ["rate-gap", "inflation"]) await expect(card(id).querySelectorAll("path[data-country]"), id).toHaveLength(2);
    for (const id of ["rate-gap", "inflation"]) {
      await expect([...card(id).querySelectorAll(".fxd-axis span")].map((e) => e.textContent), id).toEqual(["25.10", "26.12"]);
    }
  },
};

const tooltip: Play = async () => {
  const { userEvent: real } = await import("vitest/browser");
  await expect(tips()).toHaveLength(0);
  await expect(shown("fx-end").length).toBeGreaterThan(0);
  const before = size();
  const plot = all("fx-plot", card("rate-gap"))[0];
  plot.scrollIntoView({ block: "center" });
  await real.hover(plot); // 가운데 = 15개월 중 여덟 번째(26년 5월)
  await expect(await sameMonth()).toBe("26년 5월");
  const text = (id: string) => all("fx-tip", card(id))[0].textContent!;
  await expect(text("rate-gap")).toMatch(/한국 2\.5%.*미국 3\.75%/);
  if (!narrow()) {
    await expect(text("current-account")).toContain("101억 달러");
    await expect(text("foreign-portfolio")).toContain("5억 달러");
  }
  await expect(text("inflation")).toMatch(/한국 2\.1%.*미국 2\.7%/);
  for (const t of tips()) await expect(t).toMatch(/원\/달러 1,490원$/);
  await waitFor(() => expect(shown("fx-end")).toHaveLength(0)); // 짧은 전환이 끝난 뒤
  await expect(overflowX()).toBeLessThanOrEqual(0);
  for (const c of all("fx-card")) {
    const [tip] = all("fx-tip", c).filter((t) => t.checkVisibility());
    if (!tip) continue;
    await expect(rect(tip).left).toBeGreaterThanOrEqual(rect(c).left - 1);
    await expect(rect(tip).right).toBeLessThanOrEqual(rect(c).right + 1);
  }
  await expect(size()).toEqual(before);
  await real.unhover(plot);
};
export const Hover: Story = { name: "올림 — 네 카드 같은 달 말풍선 · 끝 값 숨김 · 높이 그대로", play: tooltip };
export const HoverPhone: Story = { name: "올림 — 390", globals: at(390), play: tooltip };
export const HoverNarrow: Story = { name: "올림 — 270 에서 말풍선이 카드 안", globals: at(270), play: tooltip };

export const Press: Story = {
  name: "누름 — 390 · 선 카드 두 장에 말풍선",
  globals: at(390),
  play: async () => {
    const { userEvent: real } = await import("vitest/browser");
    const plot = all("fx-plot", card("rate-gap"))[0];
    plot.scrollIntoView({ block: "center" });
    await real.click(plot);
    await expect(await sameMonth()).toBe("26년 5월");
  },
};

export const Keyboard: Story = {
  name: "키보드 — 화살표로 달 이동 · 끝에서 멈춤 · 1년 밖 달은 원/달러 없음 · Esc",
  play: async () => {
    const before = size();
    const chart = all("fx-chart", card("rate-gap"))[0];
    chart.focus();
    await expect(document.activeElement).toBe(chart);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(await sameMonth(2)).toBe("26년 12월"); // 발표 전 달 — 선 카드만
    for (let i = 0; i < 20; i++) await userEvent.keyboard("{ArrowLeft}");
    await expect(await sameMonth()).toBe("25년 10월");
    for (const t of tips()) await expect(t).not.toContain("원/달러");
    await userEvent.keyboard("{ArrowRight}");
    await expect(await sameMonth()).toBe("25년 11월");
    for (let i = 0; i < 20; i++) await userEvent.keyboard("{ArrowRight}");
    // 발표 전 달(26년 12월) — 말풍선은 선 카드 두 장만 · 막대 카드는 없음
    await waitFor(() => expect(tips()).toHaveLength(2));
    await expect(new Set(tips().map(monthOf))).toEqual(new Set(["26년 12월"]));
    for (const id of ["current-account", "foreign-portfolio"]) await expect(all("fx-tip", card(id)), id).toHaveLength(0);
    await expect(size()).toEqual(before);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tips()).toHaveLength(0));
  },
};

/** 592 미만의 막대 카드는 줄 수만큼 높음(자료는 빌드 때 정해져 화면에서 바뀌지 않음) → 선 카드 높이만 그대로 · 막대 카드는 아래 빈 공간 없음 */
const held = () => (narrow() ? ["rate-gap", "inflation"].map((id) => Math.round(rect(card(id)).height)) : size());
const noBlank = async () => {
  if (!narrow()) return;
  for (const id of ["current-account", "foreign-portfolio"]) {
    const c = card(id);
    const last = [...all("fx-rows-empty", c), ...all("fx-rows-pending", c), ...all("fx-row", c)][0];
    await expect(last, id).toBeTruthy();
    const style = getComputedStyle(c);
    await expect(rect(c).bottom - rect(last).bottom - parseFloat(style.paddingBottom) - parseFloat(style.borderBottomWidth), `${id} 카드 아래 빈 공간`).toBeLessThanOrEqual(2);
  }
};

const steady: Play = async () => {
  const before = held();
  await userEvent.click(byId(document.body, "show-empty"));
  await expect(all("fx-bar")).toHaveLength(0);
  for (const value of all("fx-value")) await expect(value.textContent).not.toMatch(/\d/);
  await expect(held()).toEqual(before);
  await noBlank();
  await userEvent.click(byId(document.body, "show-failed"));
  await expect(section().textContent).toContain(FAILED);
  await expect(section().textContent).not.toMatch(/\d+(\.\d+)?\s*(%|억)/);
  await expect(held()).toEqual(before);
  await noBlank();
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await userEvent.click(byId(document.body, "show-partial"));
  await expect(held()).toEqual(before);
  await noBlank();
  await expect(overflowX()).toBeLessThanOrEqual(0);
};
export const Steady: Story = { name: "자료 없음 · 받지 못함에도 높이 · 아래 줄 그대로", play: steady };
export const SteadyPhone: Story = { name: "자료 없음 · 받지 못함 — 390", globals: at(390), play: steady };
export const SteadyNarrow: Story = { name: "자료 없음 · 받지 못함 — 270", globals: at(270), play: steady };

export const Read: Story = {
  name: "접근성 — 그래프 이름 · 키보드 초점 · 읽히는 값 표 · 모션 줄이기",
  play: async () => {
    const charts = all("fx-chart");
    await expect(charts).toHaveLength(4);
    for (const [i, c] of charts.entries()) {
      await expect(c).toHaveAccessibleName(new RegExp(["금리", ...TITLES.slice(1)][i]));
      await expect(c.tabIndex).toBe(0);
    }
    await expect(charts[1]).toHaveAccessibleName(/120억/);
    const tables = [...section().querySelectorAll("table")];
    await expect(tables.length).toBeGreaterThan(0);
    for (const t of tables) {
      await expect(t.querySelectorAll("tbody tr")).toHaveLength(15);
      await expect(t.checkVisibility({ visibilityProperty: true })).toBe(true);
      await expect(t.closest('[aria-hidden="true"]')).toBeNull();
    }
    const text = tables.map((t) => t.textContent).join(" ");
    for (const value of ["120", "3.75", "2.7", "발표 전"]) await expect(text).toContain(value);
    for (const el of section().querySelectorAll("*")) {
      const s = getComputedStyle(el);
      if (s.animationName !== "none") await expect(parseFloat(s.animationDuration)).toBeLessThanOrEqual(0.001);
      for (const d of s.transitionDuration.split(",")) await expect(parseFloat(d)).toBeLessThanOrEqual(0.001);
    }
  },
};

/** 계열 하나만 받지 못함 — 그 카드에만 알림 · 받은 계열은 그대로 · "발표 전"과 섞지 않음 */
const partial: Play = async () => {
  await userEvent.click(byId(document.body, "show-partial"));
  const missing = (id: string) => all("fx-missing", card(id));
  if (narrow()) {
    const [note] = all("fx-rows-empty", card("current-account"));
    await expect(note).toBeVisible();
    await expect(note.textContent).toContain("받지 못");
    await expect(lines(note)).toBe(1);
    await expect(spill(card("current-account"))).toEqual([]);
    await expect(all("fx-rows-name", card("current-account"))[0].textContent).toMatch(/경상수지.*받지 못함/);
  }
  for (const id of narrow() ? ["rate-gap"] : ["rate-gap", "current-account"]) {
    const [note] = missing(id);
    await expect(note, id).toBeVisible();
    await expect(note.textContent).toBe("자료를 받지 못했습니다");
    await expect(lines(note), id).toBe(1);
    await expect(spill(card(id)), id).toEqual([]);
    await expect(card(id).textContent, id).not.toContain("발표 전");
  }
  for (const id of ["foreign-portfolio", "inflation"]) await expect(missing(id), id).toHaveLength(0);
  await expect(all("fx-value", card("rate-gap"))[0].textContent).not.toMatch(/\d/);
  await expect(all("fx-value", card("current-account"))[0].textContent).not.toMatch(/\d/);
  await expect(card("rate-gap").textContent).toContain("미국 받지 못함");
  await expect(card("rate-gap").textContent).toContain("한국 3%");
  await expect(all("fx-bar", card("current-account"))).toHaveLength(0);
  await expect(all("fx-bar", card("foreign-portfolio"))).toHaveLength(13);
  const chart = all("fx-chart", card(narrow() ? "rate-gap" : "current-account"))[0];
  if (!narrow()) await expect(chart).toHaveAccessibleName(/경상수지.*받지 못함/);
  chart.focus();
  await userEvent.keyboard("{ArrowLeft}");
  // 26년 12월 — 받지 못한 막대 카드는 15칸 그대로라 말풍선 · 발표한 달까지만 있는 외국인 카드는 없음
  await sameMonth(narrow() ? 2 : 3);
  if (!narrow()) await expect(all("fx-tip", card("current-account"))[0].textContent).toContain("받지 못함");
  await expect(all("fx-tip", card("rate-gap"))[0].textContent).toMatch(/한국 3%.*미국 받지 못함/);
  await expect(section().querySelector("table")!.textContent).toContain("받지 못함");
};
export const Partial: Story = { name: "계열 하나만 받지 못함 — 그 카드에만 알림", play: partial };
export const PartialNarrow: Story = { name: "계열 하나만 받지 못함 — 270 에서 한 줄 · 넘침 없음", globals: at(270), play: partial };

/** 달러 상세 — 구역 자리 · 다른 통화에는 없음 */
const page = (code: string, drivers?: typeof INPUT) => () => (
  <BrowseLayout latest={{ ok: true, data: latestAll }} signals={{ ok: true, data: signalList }} changes={{ ok: true, data: changes }}>
    <CurrencyDetail {...detailOf(code)} drivers={drivers} />
  </BrowseLayout>
);

export const OnUsdPage: Story = {
  name: "달러 상세 — 1년 흐름 아래 · 물가 링크 위",
  parameters: { layout: "fullscreen" },
  beforeEach: onPath("/currencies/USD"),
  render: page("USD", INPUT),
  play: async () => {
    await waitFor(() => expect(section()).toBeVisible());
    const flow = byId(document.body, "year-flow");
    const link = [...document.querySelectorAll("a")].find((a) => a.textContent?.includes("이 통화 쓰는 나라 물가 보기"))!;
    await expect(flow.compareDocumentPosition(section()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await expect(section().compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  },
};
export const OnOtherPage: Story = {
  name: "다른 통화 상세에는 구역이 없음",
  parameters: { layout: "fullscreen" },
  beforeEach: onPath("/currencies/JPY"),
  render: page("JPY"),
  play: async () => {
    await waitFor(() => expect(byId(document.body, "year-flow")).toBeVisible());
    await expect(document.querySelector('[data-testid="fx-drivers"]')).toBeNull();
  },
};

const columns = (n: number): Play => async () => {
  const tops = all("fx-card").map((c) => Math.round(rect(c).top));
  await expect(new Set(tops).size).toBe(4 / n);
};
const plotHeight = (height: number): Play => async () => {
  for (const p of all("fx-plot")) await expect(Math.round(rect(p).height)).toBe(height);
};
export const Wide: Story = { name: "1440 — 카드 2열 · 그래프 140px @design", ...custom(1440), play: async (c) => { await columns(2)(c); await plotHeight(140)(c); } };
export const Mid: Story = { name: "640 — 카드 2열 · 그래프 140px @design", ...custom(640), play: async (c) => { await columns(2)(c); await plotHeight(140)(c); } };
export const Small: Story = { name: "639 — 카드 1열 · 그래프 104px @design", ...custom(639), play: async (c) => { await columns(1)(c); await plotHeight(104)(c); } };

export const Colors: Story = {
  name: "한국 · 미국 색은 토큰 · 두 카드에서 같음 · 순매도 막대는 비쌈 색 @design",
  play: async () => {
    for (const country of ["kr", "us"]) {
      const want = colorIn(section(), `var(--hav-country-${country})`);
      for (const id of ["rate-gap", "inflation"]) await expect(getComputedStyle(card(id).querySelector(`path[data-country="${country}"]`)!).stroke).toBe(want);
    }
    const bars = all("fx-bar", card("foreign-portfolio"));
    const color = (e: Element) => getComputedStyle(e).backgroundColor;
    await expect(color(bars[0])).toBe(colorIn(section(), "var(--hav-expensive)"));
    await expect(color(bars[2])).not.toBe(color(bars[0]));
    for (const b of bars) await expect(rect(b).width).toBeLessThanOrEqual(24);
  },
};

// 작업 0595 (사용자 결정): 그래프 칸은 카드 가운데 · 끝 값은 오른쪽 바깥 여백의 점 높이 · 막대 값은 위쪽 여백 · 범례 달 없음 · 카드 높이 그대로
const rates = (list: number[]) => {
  const values = Array.from({ length: 12 }, () => 100);
  for (const [i, r] of list.entries()) values.push(values[i] * (1 + r / 100));
  return values.map((value, i) => ({ period: new Date(Date.UTC(2024, 9 + i, 1)).toISOString().slice(0, 7), value }));
};
const KR = [2.0, 2.0, 2.2, 2.6, 3.1, 3.2, 2.8, 3.1, 3.0, 2.9, 3.0, 2.9];
const US = [2.4, 2.4, 3.3, 3.8, 4.3, 3.5, 3.4, 3.4, 3.5, 3.6, 3.5, 3.7];
/** 경상수지 끝에서부터 두 달 (백만 달러) */
const LAST_TWO: Record<number, number> = { 0: 50400, 1: 61300 };
/** 운영 모양 — 미국이 두 달 늦어 한국 선이 더 이어짐 · 경상수지 끝 504억(500억 눈금선 바로 위) · 앞 달 613억(옆 막대가 더 높음) */
const REAL = fxDriversView(
  { ...INPUT, krCpi: rates([...KR, 2.8, 2.7]), usCpi: rates(US), usRate: INPUT.usRate.slice(0, -2), currentAccount: INPUT.currentAccount.map((p, i, a) => ({ ...p, value: LAST_TWO[a.length - 1 - i] ?? p.value })) },
  RATES,
  TODAY,
);
/** 두 나라 끝 값이 같아 두 글자가 부딪힐 때 */
const TIE = fxDriversView({ ...INPUT, krCpi: rates([...KR, 2.8, 2.7]), usCpi: rates([...US.slice(0, -1), 2.9]) }, RATES, TODAY);
const textRect = (el: Element) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
};
const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
// 작업 0595 덧붙임: 기준 달(두 나라 모두 값이 있는 달) 뒤로 이어지는 선은 점선 · 흐리게 · 끝 점 없음 · 기준 달 안내선과 달 글자
const monthLabel = (c: HTMLElement) => [...all("fx-plot", c)[0].querySelectorAll<HTMLElement>("*")].find((e) => !e.children.length && /^\d{1,2}월$/.test(e.textContent!.trim()) && e.getBoundingClientRect().width > 0);
const dashed = (c: HTMLElement) => [...c.querySelectorAll<SVGPathElement>('[data-testid="fx-plot"] svg path')].filter((p) => getComputedStyle(p).strokeDasharray !== "none" && getComputedStyle(p).fill === "none");
const marked = (c: HTMLElement, month: string): string[] => {
  const bad: string[] = [];
  const label = monthLabel(c);
  if (!label) return [`기준 달 글자 '${month}' 없음`];
  if (label.textContent!.trim() !== month) bad.push(`기준 달 글자 '${label.textContent}'`);
  if (!label.closest('[aria-hidden="true"]')) bad.push("기준 달 글자가 접근성 트리에 읽힘");
  const plot = rect(all("fx-plot", c)[0]);
  const r = textRect(label);
  // 안내선 오른쪽 4px · 그래프 안 위 끝
  const dots = all("fx-end", c).map((e) => rect(e.previousElementSibling!));
  const guideX = dots[0].left + dots[0].width / 2;
  if (Math.abs(r.left - guideX - 4) > 2) bad.push(`기준 달 글자가 안내선에서 ${(r.left - guideX).toFixed(1)}px`);
  if (r.top < plot.top - 3 || r.top > plot.top + 8 || r.right > rect(c).right) bad.push("기준 달 글자가 그래프 위 끝이 아님");
  const others = [...c.querySelectorAll<HTMLElement>(".fxd-end, .fxd-tick, .fxd-fact *, .fxd-dot")].filter((e) => e !== label && !e.contains(label));
  for (const o of others) if (hit(r, o.matches(".fxd-dot") ? rect(o) : textRect(o))) bad.push(`기준 달 글자가 '${o.textContent || "점"}' 에 겹침`);
  const svg = c.querySelector('[data-testid="fx-plot"] svg')!.getBoundingClientRect();
  const paths = [...c.querySelectorAll<SVGPathElement>("path.fxd-line, path[data-country]")];
  for (const path of paths) {
    const points = [...path.getAttribute("d")!.matchAll(/([ML])([\d.]+),([\d.]+)/g)].map((m) => ({ move: m[1] === "M", x: svg.left + (Number(m[2]) / 100) * svg.width, y: svg.top + (Number(m[3]) / 100) * svg.height }));
    const struck = points.slice(1).some((to, i) => !to.move && Array.from({ length: 101 }, (_, k) => k / 100).some((t) => {
      const x = points[i].x + (to.x - points[i].x) * t;
      const y = points[i].y + (to.y - points[i].y) * t;
      return x > r.left && x < r.right && y > r.top + 1 && y < r.bottom - 1;
    }));
    if (struck) bad.push(`기준 달 글자를 ${path.dataset.country} 선이 지남`);
    const xs = points.map((p) => p.x);
    if (getComputedStyle(path).strokeDasharray === "none" && Math.max(...xs) > guideX + 1) bad.push(`${path.dataset.country} 기준 달 뒤 실선`);
  }
  const tail = dashed(c);
  if (!tail.length) bad.push("점선 없음");
  for (const p of tail) {
    if (getComputedStyle(p).opacity !== "0.45") bad.push(`점선 opacity ${getComputedStyle(p).opacity}`);
    if (getComputedStyle(p).strokeDasharray.replace(/px|,/g, "") !== "3 3") bad.push(`점선 간격 ${getComputedStyle(p).strokeDasharray}`);
    if (Math.abs(p.getBoundingClientRect().left - guideX) > 1.5) bad.push("점선이 기준 달에서 시작하지 않음");
    if (!p.closest('[aria-hidden="true"]')) bad.push("점선이 접근성 트리에 읽힘");
  }
  for (const d of c.querySelectorAll(".fxd-dot")) if (rect(d).left + rect(d).width / 2 > guideX + 1) bad.push("기준 달 뒤에 점");
  return bad;
};
/** 막대 값 글자는 눈금선 위에 와도 됨 — 글자가 눈금선보다 뒤에 그려지고(위) 카드 바탕색 테두리가 선을 가림 */
const masked = (value: Element, plot: Element) => {
  const svg = plot.querySelector("svg")!;
  const shadow = getComputedStyle(value).textShadow;
  const paper = getComputedStyle(value.closest('[data-testid="fx-card"]')!).backgroundColor;
  return value.matches(".fxd-cap") && !!(svg.compareDocumentPosition(value) & Node.DOCUMENT_POSITION_FOLLOWING) && shadow.includes(paper);
};
const layout = (heights: { card: number; plot: number }): Play => async () => {
  await document.fonts.ready;
  const bad: string[] = [];
  const sides: string[] = [];
  for (const [i, c] of all("fx-card").entries()) {
    const name = TITLES[i];
    if (narrow() && c.querySelector('[data-testid="fx-rows"]')) continue;
    const box = rect(c);
    const plotEl = all("fx-plot", c)[0];
    const plot = rect(plotEl);
    const [left, right] = [plot.left - box.left, box.right - plot.right];
    sides.push(`${Math.round(left)}/${Math.round(right)}`);
    if (Math.abs(left - right) > 1) bad.push(`${name} 좌우 여백 ${left} · ${right}`);
    if (Math.abs(box.height - heights.card) > 0.5) bad.push(`${name} 카드 높이 ${box.height}`);
    if (Math.abs(plot.height - heights.plot) > 0.5) bad.push(`${name} 그래프 높이 ${plot.height}`);
    const fact = c.querySelector(".fxd-fact")!;
    if (lines(fact) !== 1) bad.push(`${name} 범례 ${lines(fact)}줄`);
    if (all("fx-month", c).length) bad.push(`${name} 달 표시가 남음`);
    const inside = (r: DOMRect) => r.left >= box.left - 0.5 && r.right <= box.right + 0.5;
    // 눈금 글자 — 왼쪽 여백 안 · 한 줄
    for (const t of c.querySelectorAll<HTMLElement>(".fxd-tick")) {
      const r = textRect(t);
      if (!inside(r) || r.right > plot.left + 0.5 || lines(t) !== 1) bad.push(`${name} 눈금 '${t.textContent}'`);
    }
    // 눈금선 · 0 선
    const svg = plotEl.querySelector("svg");
    const gridY = svg ? [...svg.querySelectorAll("line")].map((l) => rect(l).top) : [...plotEl.querySelectorAll<HTMLElement>(".fxd-grid, .fxd-zero")].map((l) => rect(l).top);
    const values = all("fx-end", c);
    if (c.querySelector('[data-testid="fx-bar"]') && !c.querySelector(".fxd-cap")) bad.push(`${name} 막대 값 글자 없음`);
    for (const v of values) {
      const r = textRect(v);
      if (!inside(r) || lines(v) !== 1) bad.push(`${name} 값 '${v.textContent}' 카드 밖`);
      if (!masked(v, plotEl) && gridY.some((y) => y > r.top + 2 && y < r.bottom - 2 && r.left < plot.right - 0.5)) bad.push(`${name} 값 '${v.textContent}' 눈금선에 겹침`);
      if (all("fx-bar", c).some((b) => hit(r, rect(b)))) bad.push(`${name} 값 '${v.textContent}' 막대에 겹침`);
    }
    // 선 카드 끝 값 — 그래프 오른쪽 바깥 · 점 높이(두 점이 가까우면 벌림) · 서로 안 겹침
    const ends = all("fx-end", c);
    if (ends.length === 2) {
      const [a, b] = ends.map(textRect);
      const dots = ends.map((e) => rect(e.previousElementSibling!));
      const mid = (r: DOMRect) => r.top + r.height / 2;
      // 줄 상자는 글자보다 위아래로 넓음 — 글자끼리는 2px 까지의 상자 겹침으로 닿지 않음
      if (hit(a, b) && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) bad.push(`${name} 끝 값 두 글자 겹침`);
      const apart = Math.abs(mid(dots[0]) - mid(dots[1])) >= Math.max(a.height, b.height) + 4;
      [a, b].forEach((r, k) => {
        if (r.left < plot.right - 0.5) bad.push(`${name} 끝 값 '${ends[k].textContent}' 그래프 안 (${Math.round(plot.right - r.left)}px)`);
        if (apart && Math.abs(mid(r) - mid(dots[k])) > 2) bad.push(`${name} 끝 값 '${ends[k].textContent}' 점 높이에서 ${Math.round(Math.abs(mid(r) - mid(dots[k])))}px`);
      });
    }
  }
  bad.push(...marked(card("inflation"), "9월"));
  await expect(new Set(sides).size, `네 카드 그래프 시작 · 끝: ${sides.join(" ")}`).toBe(1);
  await expect(bad).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(spill(section())).toEqual([]);
};
const NARROW = { card: 257.09, plot: 104 };
const WIDE = { card: 303.89, plot: 140 };
const fitted = (width: number, view: typeof REAL, what: string): Story => ({
  name: `${width} — ${what} · 가운데 · 끝 값 바깥 · 겹침 없음 · 높이 그대로`,
  ...custom(width),
  render: () => <FxDrivers view={view} />,
  play: layout(width < 640 ? NARROW : WIDE),
});
export const Fit270 = fitted(270, REAL, "운영 모양");
export const Fit320 = fitted(320, REAL, "운영 모양");
export const Fit390 = fitted(390, REAL, "운영 모양");
export const Fit639 = fitted(639, REAL, "운영 모양");
export const Fit640 = fitted(640, REAL, "운영 모양");
export const Fit768 = fitted(768, REAL, "운영 모양");
export const Fit1280 = fitted(1280, REAL, "운영 모양");
export const Fit1440 = fitted(1440, REAL, "운영 모양");
export const Fit1600 = fitted(1600, REAL, "운영 모양");
export const Tie270 = fitted(270, TIE, "끝 값이 같음");
export const Tie390 = fitted(390, TIE, "끝 값이 같음");
export const Tie1280 = fitted(1280, TIE, "끝 값이 같음");

/** 두 나라가 같은 달(9월)에 끝남 — 안내선 · 달 글자 · 점선 없음 */
const SAME = fxDriversView({ ...INPUT, krCpi: rates(KR), usCpi: rates(US) }, RATES, TODAY);
const unmarked = (width: 390 | 1440): Story => ({
  name: `${width} — 같은 달에 끝나면 기준 달 안내선 · 점선 없음`,
  ...custom(width),
  render: () => <FxDrivers view={SAME} />,
  play: async () => {
    await document.fonts.ready;
    const c = card("inflation");
    await expect(all("fx-end", c)).toHaveLength(2);
    await expect(monthLabel(c)).toBeUndefined();
    await expect(dashed(c)).toEqual([]);
    await expect(c.querySelectorAll("path.fxd-line")).toHaveLength(2);
  },
});
export const Same390 = unmarked(390);
export const Same1440 = unmarked(1440);

// 작업 0595 덧붙임: 592 미만에서 두 막대 카드는 줄(달 · 가로 막대 · 값) · 592 이상은 세로 막대 + 값 글자
const BAR_CARDS = [["current-account", "경상수지"], ["foreign-portfolio", "외국인"]] as const;
const visible = (id: string, root: Element) => all(id, root).filter((e) => e.checkVisibility({ visibilityProperty: true }) && rect(e).width > 0);
const tableValues = (head: string) => {
  const table = section().querySelector("table")!;
  const column = [...table.querySelectorAll("thead th")].findIndex((th) => th.textContent!.includes(head));
  return [...table.querySelectorAll("tbody tr")]
    .map((tr) => ({ month: tr.children[0].textContent!, value: tr.children[column].textContent!.replace(/[^0-9.\-−]/g, "") }))
    .filter((row) => /\d/.test(row.value));
};
const rowsPlay: Play = async () => {
  await document.fonts.ready;
  const bad: string[] = [];
  for (const [id, head] of BAR_CARDS) {
    const c = card(id);
    const want = tableValues(head);
    const list = visible("fx-rows", c)[0];
    if (!list) {
      bad.push(`${id} 줄 목록 없음`);
      continue;
    }
    if (!list.closest('[aria-hidden="true"]')) bad.push(`${id} 줄 목록이 접근성 트리에 읽힘`);
    if (visible("fx-bar", c).length || [...c.querySelectorAll(".fxd-cap, .fxd-tick")].some((e) => e.checkVisibility({ visibilityProperty: true }))) bad.push(`${id} 세로 그래프가 남음`);
    const rows = visible("fx-row", list);
    const got = rows.map((row) => {
      const [, yy, mm] = row.children[0].textContent!.trim().match(/^(\d{2})\.(\d{1,2})$/) ?? [];
      return { month: `${yy}년 ${Number(mm)}월`, value: row.children[2].textContent!.replace(/[^0-9.\-−]/g, "") };
    });
    if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${id} 줄 값이 표와 다름: ${JSON.stringify(got.slice(-3))} ≠ ${JSON.stringify(want.slice(-3))}`);
    const scale: number[] = [];
    const zero = visible("fx-row-zero", list);
    rows.forEach((row, i) => {
      const [month, , value] = [...row.children] as HTMLElement[];
      if (lines(month) !== 1 || lines(value) !== 1) bad.push(`${id} ${i}째 줄 줄바꿈`);
      if (i && rect(row).top < rect(rows[i - 1]).bottom - 0.5) bad.push(`${id} ${i}째 줄 겹침`);
      const weight = Number(getComputedStyle(value).fontWeight);
      if (i === rows.length - 1 ? weight < 700 : weight >= 700) bad.push(`${id} ${i}째 줄 굵기 ${weight}`);
      const bar = visible("fx-row-bar", row)[0];
      const n = Number(got[i]?.value.replace("−", "-"));
      if (!bar) return void (Math.abs(n) > 20 && bad.push(`${id} ${i}째 줄 막대 없음`));
      const [b, track] = [rect(bar), rect(row.children[1])];
      if (b.left < track.left - 0.5 || b.right > track.right + 0.5) bad.push(`${id} ${i}째 막대가 칸 밖`);
      if (Math.abs(n) > 100) scale.push(b.width / Math.abs(n));
      if (zero.length) {
        const z = rect(zero[Math.min(i, zero.length - 1)]).left;
        if (Math.abs((n < 0 ? b.right : b.left) - z) > 2) bad.push(`${id} ${i}째 막대가 0 기준선에서 떨어짐`);
      }
    });
    if (Math.max(...scale) / Math.min(...scale) > 1.05) bad.push(`${id} 막대 길이가 값에 비례하지 않음`);
    if (want.some((r) => /[-−]/.test(r.value)) && !zero.length) bad.push(`${id} 0 기준선 없음`);
    const pending = visible("fx-rows-pending", c)[0];
    if (pending?.textContent?.trim() !== "26.11 · 26.12 발표 전" || lines(pending) !== 1) bad.push(`${id} 발표 전 줄 '${pending?.textContent}'`);
    else if (rect(pending).top < rect(rows.at(-1)!).bottom - 0.5) bad.push(`${id} 발표 전 줄이 맨 아래가 아님`);
  }
  // 줄 수는 실제 달 수 — 마지막 글 아래는 카드 안쪽 여백뿐
  for (const [id] of BAR_CARDS) {
    const c = card(id);
    const last = [...visible("fx-rows-pending", c), ...visible("fx-row", c)][0];
    if (!last) continue;
    const blank = rect(c).bottom - rect(last).bottom - parseFloat(getComputedStyle(c).paddingBottom) - parseFloat(getComputedStyle(c).borderBottomWidth);
    if (blank > 2) bad.push(`${id} 카드 아래 빈 공간 ${blank.toFixed(0)}px`);
  }
  for (const id of ["rate-gap", "inflation"]) if (all("fx-rows", card(id)).length || card(id).querySelectorAll("path[data-country]").length < 2) bad.push(`${id} 선 카드가 바뀜`);
  await expect(bad).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(spill(section())).toEqual([]);
};
const rowsAt = (width: number): Story => ({ name: `${width} — 막대 카드는 가로 막대 · 값은 표와 같음`, ...custom(width), render: () => <FxDrivers view={VIEWS.full} />, play: rowsPlay });
export const Rows270 = rowsAt(270);
export const Rows320 = rowsAt(320);
export const Rows390 = rowsAt(390);
export const Rows591 = rowsAt(591);

const columnsAt = (width: number): Story => ({
  name: `${width} — 막대 카드는 세로 막대 · 줄 목록 없음`,
  ...custom(width),
  render: () => <FxDrivers view={VIEWS.full} />,
  play: async () => {
    await document.fonts.ready;
    for (const [id] of BAR_CARDS) {
      await expect(visible("fx-rows", card(id)), id).toHaveLength(0);
      await expect(visible("fx-bar", card(id)), id).toHaveLength(13);
      await expect(card(id).querySelector(".fxd-cap")!.checkVisibility(), id).toBe(true);
    }
  },
});
export const Columns592 = columnsAt(592);
export const Columns768 = columnsAt(768);
export const Columns1440 = columnsAt(1440);

/** 숨긴 세로 그래프는 탭 정지 · 낭독에서 빠지고 이름만 남음 */
const focusAt = (width: 591 | 592): Story => ({
  name: `${width} — 막대 카드 탭 정지 ${width < 592 ? 0 : 2} · 그래프 이름은 읽힘`,
  ...custom(width),
  render: () => <FxDrivers view={VIEWS.full} />,
  play: async () => {
    const stops: string[] = [];
    (document.activeElement as HTMLElement | null)?.blur();
    for (let i = 0; i < 8; i++) {
      await userEvent.tab();
      const id = (document.activeElement as HTMLElement).closest<HTMLElement>('[data-testid="fx-card"]')?.dataset.card;
      if (id && !stops.includes(id)) stops.push(id);
    }
    const want = width < 592 ? ["rate-gap", "inflation"] : ["rate-gap", "current-account", "foreign-portfolio", "inflation"];
    await expect(stops).toEqual(want);
    for (const [id, title] of BAR_CARDS) {
      const name = all("fx-rows-name", card(id))[0];
      await expect(getComputedStyle(name).display === "none", id).toBe(width >= 592);
      await expect(name.textContent, id).toContain(title);
      await expect(name.textContent, id).toContain("15개월 그래프");
      await expect(name.closest("[aria-hidden]"), id).toBeNull();
    }
  },
});
export const Focus591 = focusAt(591);
export const Focus592 = focusAt(592);

// 작업 0596: 592 이상 막대 카드 — 값 글자는 마지막 막대 가운데(양수는 칸 위 · 음수는 칸 아래) · 1px 점선 · 빈 달 칸 없음 · 세로 한 줄
const AIM = fxDriversView(
  { ...INPUT, currentAccount: INPUT.currentAccount.map((p, i, a) => ({ ...p, value: LAST_TWO[a.length - 1 - i] ?? p.value })), foreignPortfolio: INPUT.foreignPortfolio.map((p, i, a) => (i === a.length - 1 ? { ...p, value: -17400 } : p)) },
  RATES,
  TODAY,
);
const centerX = (r: DOMRect) => r.left + r.width / 2;
const aligned = (width: number, view: typeof AIM): Story => ({
  name: `${width} — 값 글자 · 점선 · 마지막 막대 · 축 끝이 한 세로줄 · 겹침 · 넘침 없음 · 높이 그대로`,
  ...custom(width),
  render: () => <FxDrivers view={view} />,
  play: async () => {
    await document.fonts.ready;
    const bad: string[] = [];
    for (const [id] of BAR_CARDS) {
      const c = card(id);
      const plot = rect(all("fx-plot", c)[0]);
      const bars = visible("fx-bar", c);
      const bar = bars.at(-1)!;
      const negative = bar.hasAttribute("data-negative");
      const cap = c.querySelector<HTMLElement>(".fxd-cap")!;
      const guide = all("fx-cap-guide", c)[0];
      const axis = [...c.querySelectorAll<HTMLElement>(".fxd-axis span")].at(-1)!;
      const [b, t, a] = [rect(bar), textRect(cap), textRect(axis)];
      const slots = c.querySelectorAll(".fxd-slot");
      if (slots.length !== bars.length) bad.push(`${id} 칸 ${slots.length} · 막대 ${bars.length}`);
      if (plot.right - b.right > plot.width / bars.length) bad.push(`${id} 오른쪽 빈 칸 ${(plot.right - b.right).toFixed(0)}px`);
      if (lines(axis) !== 1) bad.push(`${id} 축 끝 글자 ${lines(axis)}줄`);
      if (axis.textContent !== "26.10") bad.push(`${id} 축 끝 '${axis.textContent}'`);
      if (c.textContent!.includes("발표 전") && [...c.querySelectorAll(".fxd-pending")].some((e) => e.checkVisibility())) bad.push(`${id} "발표 전" 이 남음`);
      const x = centerX(b);
      for (const [what, got] of [["값 글자", centerX(t)], ["축 끝 글자", centerX(a)], ["점선", guide ? centerX(rect(guide)) : NaN]] as const) {
        if (!(Math.abs(got - x) <= 1)) bad.push(`${id} ${what} 가운데 어긋남 ${(got - x).toFixed(1)}px`);
      }
      const css = getComputedStyle(cap);
      if (css.marginLeft !== "0px" || parseFloat(css.transitionDuration) > 0.001) bad.push(`${id} 값 글자 margin-left ${css.marginLeft} · transition ${css.transitionDuration}`);
      if (negative ? t.bottom > plot.bottom + 1 || t.bottom < plot.bottom - 8 : t.bottom > plot.top + 1) bad.push(`${id} 값 글자 세로 자리 (칸 ${negative ? "아래" : "위"}에서 ${(t.bottom - (negative ? plot.bottom : plot.top)).toFixed(1)}px)`);
      if (guide) {
        const g = rect(guide);
        const style = getComputedStyle(guide);
        if (style.borderLeftStyle !== "dashed" || style.borderLeftWidth !== "1px" || style.borderLeftColor !== colorIn(c, "var(--hav-line)")) bad.push(`${id} 점선 모양 ${style.borderLeft}`);
        if (!guide.closest('[aria-hidden="true"]')) bad.push(`${id} 점선이 접근성 트리에 읽힘`);
        const [fromBar, toCap] = negative ? [g.top - b.bottom, t.top - g.bottom] : [b.top - g.bottom, g.top - t.bottom];
        if (Math.abs(fromBar) > 1.5 || toCap < -3 || toCap > 6) bad.push(`${id} 점선이 막대 끝(${fromBar.toFixed(1)}) · 값 글자(${toCap.toFixed(1)})에 닿지 않음`);
      }
      const others = [...bars, ...c.querySelectorAll<HTMLElement>(".fxd-tick, .fxd-axis span, .fxd-fact, .fxd-value")];
      for (const o of others) if (hit(t, o.matches(".fxd-bar") ? rect(o) : textRect(o))) bad.push(`${id} 값 글자가 '${o.textContent || "막대"}' 에 겹침`);
      const box = rect(c);
      if (t.left < box.left || t.right > box.right || a.right > box.right || lines(cap) !== 1) bad.push(`${id} 값 · 축 글자 카드 밖 · 줄바꿈`);
    }
    for (const [i, c] of all("fx-card").entries()) if (Math.abs(rect(c).height - (width < 640 ? NARROW : WIDE).card) > 0.5) bad.push(`${TITLES[i]} 카드 높이 ${rect(c).height}`);
    await expect(bad).toEqual([]);
    await expect(overflowX()).toBeLessThanOrEqual(0);
    await expect(spill(section())).toEqual([]);
  },
});
export const Aim592 = aligned(592, AIM);
export const Aim768 = aligned(768, AIM);
export const Aim1024 = aligned(1024, AIM);
export const Aim1440 = aligned(1440, AIM);
export const Aim1600 = aligned(1600, AIM);

/** 누름 위치는 막대 카드의 자기 칸 수로 계산 — 마지막 막대를 누르면 그 달 */
export const PressBar: Story = {
  name: "1440 — 막대 카드의 첫 · 마지막 막대를 누르면 그 달 · 네 카드 같은 달",
  ...custom(1440),
  render: () => <FxDrivers view={VIEWS.full} />,
  play: async () => {
    const { userEvent: real } = await import("vitest/browser");
    const plot = all("fx-plot", card("current-account"))[0];
    plot.scrollIntoView({ block: "center" });
    const bars = visible("fx-bar", card("current-account"));
    const width = rect(plot).width;
    for (const [bar, month] of [[bars.at(-1)!, "26년 10월"], [bars[0], "25년 10월"]] as const) {
      await real.click(plot, { position: { x: centerX(rect(bar)) - rect(plot).left, y: rect(plot).height / 2 } });
      await expect(centerX(rect(bar)) - rect(plot).left).toBeLessThan(width);
      await waitFor(async () => expect(await sameMonth()).toBe(month));
    }
  },
};

