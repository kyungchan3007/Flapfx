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
const tips = () => shown("fx-tip").map((t) => t.textContent ?? "");
const monthOf = (text: string) => text.match(/\d{2}년 \d{1,2}월/)?.[0] ?? "";
/** 네 카드 말풍선이 같은 달인지 보고 그 달을 돌려줌 */
async function sameMonth() {
  await waitFor(() => expect(tips()).toHaveLength(4));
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
  // "발표 전" 글자는 막대 · 끝 값 · 아래 기간 글자와 겹치지 않음
  for (const id of ["current-account", "foreign-portfolio"]) {
    const note = [...all("fx-plot", card(id))[0].querySelectorAll<HTMLElement>("*")].find((e) => e.textContent === "발표 전")!;
    const a = rect(note);
    const period = [...card(id).querySelectorAll<HTMLElement>("span")].filter((e) => e.textContent === "26.12");
    await expect(period, id).toHaveLength(1);
    const over = [...all("fx-bar", card(id)), ...all("fx-end", card(id)), ...period].filter((e) => {
      const b = rect(e);
      return a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
    });
    await expect(over, `${id} — "발표 전" 과 겹친 수`).toHaveLength(0);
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
  // 작업 0594: 선 카드 두 장은 끝 값의 달을 범례 뒤에 · 좁은 폭에서도 보이고 한 줄
  for (const id of ["rate-gap", "inflation"]) {
    const [month] = all("fx-month", card(id));
    await expect(month, `${id} 달 표시`).toBeVisible();
    await expect(month.textContent).toMatch(/^\d{1,2}월$/);
    await expect(lines(month.parentElement!), `${id} 범례 줄`).toBe(1);
  }
};

export const W270: Story = { name: "270 — 넘침 없음 · 문구 한 줄", globals: at(270), play: oneLine };
export const W320: Story = { name: "320 — 넘침 없음 · 문구 한 줄", globals: at(320), play: oneLine };
export const W390: Story = { name: "390 — 넘침 없음 · 문구 한 줄", globals: at(390), play: oneLine };
export const W640: Story = { name: "640 — 넘침 없음", ...custom(640), play: fits };
export const W1440: Story = { name: "1440 — 넘침 없음", ...custom(1440), play: fits };

export const Values: Story = {
  name: "큰 숫자 · 발표 전 칸 · 막대는 받은 달만",
  play: async () => {
    await expect(card("rate-gap").textContent).toMatch(/[-−]0\.75\s*%p/);
    await expect(card("current-account").textContent).toMatch(/120\s*억 달러/);
    await expect(card("foreign-portfolio").textContent).toContain("10월 · 전달 12억");
    await expect(card("inflation").textContent).toMatch(/2\.1\s*%/);
    for (const id of ["current-account", "foreign-portfolio"]) {
      await expect(all("fx-bar", card(id)), id).toHaveLength(13);
      await expect(card(id).textContent, id).toContain("발표 전");
    }
    for (const id of ["rate-gap", "inflation"]) await expect(card(id).querySelectorAll("path[data-country]"), id).toHaveLength(2);
    for (const c of all("fx-card")) {
      await expect(c.textContent).toContain("25.10");
      await expect(c.textContent).toContain("26.12");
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
  await expect(text("current-account")).toContain("101억 달러");
  await expect(text("foreign-portfolio")).toContain("5억 달러");
  await expect(text("inflation")).toMatch(/한국 2\.1%.*미국 2\.7%/);
  for (const t of tips()) await expect(t).toMatch(/원\/달러 1,490원$/);
  await waitFor(() => expect(shown("fx-end")).toHaveLength(0)); // 짧은 전환이 끝난 뒤
  await expect(overflowX()).toBeLessThanOrEqual(0);
  for (const c of all("fx-card")) {
    const [tip] = all("fx-tip", c);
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
  name: "누름 — 네 카드에 말풍선",
  globals: at(390),
  play: async () => {
    const { userEvent: real } = await import("vitest/browser");
    const plot = all("fx-plot", card("current-account"))[0];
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
    await sameMonth();
    for (let i = 0; i < 20; i++) await userEvent.keyboard("{ArrowLeft}");
    await expect(await sameMonth()).toBe("25년 10월");
    for (const t of tips()) await expect(t).not.toContain("원/달러");
    await userEvent.keyboard("{ArrowRight}");
    await expect(await sameMonth()).toBe("25년 11월");
    for (let i = 0; i < 20; i++) await userEvent.keyboard("{ArrowRight}");
    await expect(await sameMonth()).toBe("26년 12월");
    await expect(all("fx-tip", card("current-account"))[0].textContent).toContain("발표 전");
    await expect(all("fx-tip", card("current-account"))[0].textContent).not.toMatch(/\d억/);
    await expect(size()).toEqual(before);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tips()).toHaveLength(0));
  },
};

const steady: Play = async () => {
  const before = size();
  await userEvent.click(byId(document.body, "show-empty"));
  await expect(all("fx-bar")).toHaveLength(0);
  for (const value of all("fx-value")) await expect(value.textContent).not.toMatch(/\d/);
  await expect(size()).toEqual(before);
  await userEvent.click(byId(document.body, "show-failed"));
  await expect(section().textContent).toContain(FAILED);
  await expect(section().textContent).not.toMatch(/\d+(\.\d+)?\s*(%|억)/);
  await expect(size()).toEqual(before);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await userEvent.click(byId(document.body, "show-partial"));
  await expect(size()).toEqual(before);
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
  for (const id of ["rate-gap", "current-account"]) {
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
  const chart = all("fx-chart", card("current-account"))[0];
  await expect(chart).toHaveAccessibleName(/경상수지.*받지 못함/);
  chart.focus();
  await userEvent.keyboard("{ArrowLeft}");
  await sameMonth();
  await expect(all("fx-tip", card("current-account"))[0].textContent).toContain("받지 못함");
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

// 작업 0594: 한쪽 발표가 늦어 선이 더 이어질 때 — 끝 값 글자는 선 끝이 아니라 범례 달의 점 옆 (선 끝 값으로 읽히지 않게)
const LAG = fxDriversView({ ...INPUT, usRate: INPUT.usRate.slice(0, -3), usCpi: INPUT.usCpi.slice(0, -3) }, RATES, TODAY);
const lagged: Play = async () => {
  await document.fonts.ready;
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(spill(section())).toEqual([]);
  for (const id of ["rate-gap", "inflation"]) {
    const labels = all("fx-end", card(id));
    await expect(labels, id).toHaveLength(2);
    for (const label of labels) {
      const dot = rect(label.previousElementSibling!);
      const text = rect(label);
      const gap = Math.max(dot.left - text.right, text.left - dot.right, 0);
      await expect(gap, `${id} '${label.textContent}' 점과의 가로 거리`).toBeLessThanOrEqual(16);
    }
    const [a, b] = labels.map(rect);
    await expect(a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5, `${id} 끝 값 두 글자 겹침`).toBe(false);
  }
};
const lag = (width: 270 | 320 | 390): Story => ({ name: `${width} — 늦은 발표 · 끝 값은 그 달 점 옆`, globals: at(width), render: () => <FxDrivers view={LAG} />, play: lagged });
export const Lag270 = lag(270);
export const Lag320 = lag(320);
export const Lag390 = lag(390);
export const Lag1280: Story = { ...lag(390), name: "1280 — 늦은 발표 · 끝 값은 그 달 점 옆", globals: at(1280) };

// 작업 0595: 끝 라벨 글자를 이어지는 선이 지나지 않음 (취소선처럼 보였음) — 실제 화면의 선분과 글자 상자로 확인
const rates = (list: number[]) => {
  const values = Array.from({ length: 12 }, () => 100);
  for (const [i, r] of list.entries()) values.push(values[i] * (1 + r / 100));
  return values.map((value, i) => ({ period: new Date(Date.UTC(2024, 9 + i, 1)).toISOString().slice(0, 7), value }));
};
const KR = [2.0, 2.0, 2.2, 2.6, 3.1, 3.2, 2.8, 3.1, 3.0, 2.9, 3.0, 2.9];
const US = [2.4, 2.4, 3.3, 3.8, 4.3, 3.5, 3.4, 3.4, 3.5, 3.6, 3.5, 3.7];
const trailing = (after: number[]) => fxDriversView({ ...INPUT, krCpi: rates([...KR, ...after]), usCpi: rates(US) }, RATES, TODAY);
const struck = () => {
  const box = card("inflation");
  const svg = box.querySelector("svg")!.getBoundingClientRect();
  const segments = [...box.querySelectorAll<SVGPathElement>("path.fxd-line")].flatMap((path) => {
    const points = [...path.getAttribute("d")!.matchAll(/([ML])([\d.]+),([\d.]+)/g)].map((m) => ({ move: m[1] === "M", x: svg.left + (Number(m[2]) / 100) * svg.width, y: svg.top + (Number(m[3]) / 100) * svg.height }));
    return points.slice(1).flatMap((to, i) => (to.move ? [] : [{ country: path.dataset.country, from: points[i], to }]));
  });
  return all("fx-end", box).flatMap((label) => {
    const range = document.createRange();
    range.selectNodeContents(label);
    const r = range.getBoundingClientRect();
    return segments
      .filter(({ from, to }) =>
        Array.from({ length: 201 }, (_, s) => s / 200).some((s) => {
          const x = from.x + (to.x - from.x) * s;
          const y = from.y + (to.y - from.y) * s;
          return x > r.left && x < r.right && y > r.top + 2 && y < r.bottom - 2;
        }),
      )
      .map(({ country }) => `'${label.textContent}' ↔ ${country} 선`);
  });
};
const clear = (width: 270 | 390 | 1280, after: number[]): Story => ({
  name: `${width} — 끝 값 글자를 지나는 선 없음 (뒤 ${after.join(" · ")})`,
  globals: at(width),
  render: () => <FxDrivers view={trailing(after)} />,
  play: async () => {
    await document.fonts.ready;
    await expect(all("fx-end", card("inflation")).map((e) => e.textContent)).toEqual(["2.9%", "3.7%"]);
    await expect(struck()).toEqual([]);
    await expect(spill(card("inflation"))).toEqual([]);
  },
});
export const ClearDown270 = clear(270, [2.8, 2.7]);
export const ClearDown390 = clear(390, [2.8, 2.7]);
export const ClearDown1280 = clear(1280, [2.8, 2.7]);
export const ClearUp270 = clear(270, [3.0, 3.1]);
export const ClearUp390 = clear(390, [3.0, 3.1]);
export const ClearUp1280 = clear(1280, [3.0, 3.1]);
export const ClearFlat270 = clear(270, [2.9, 2.9]);
export const ClearFlat390 = clear(390, [2.9, 2.9]);
export const ClearFlat1280 = clear(1280, [2.9, 2.9]);

