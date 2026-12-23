// 통화 상세 — 한 줄 답 · 국기 · 환전 카드 · 물가 링크 · 범위 카드 · 1년 흐름 · e2e link-one · currency-answer-faq · currency-chart 들에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { area, inMore } from "../_play/fold";
import { fullMotion } from "../_play/motion";
import { byId, lines, overflowX, rect, round, spill } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = {
  title: "운영/currencies/상세",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPath("/currencies/USD"),
  render: () => <CurrencyPage code="USD" />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const ready = () => waitFor(() => expect(byId(doc(), "currency-answer")).toBeVisible());
const LINK = "이 통화 쓰는 나라 물가 보기";
const link = () => document.querySelector<HTMLAnchorElement>('a[href^="/prices/currency/"]');
const hiddenLink = () => [...document.querySelectorAll<HTMLElement>("span[aria-hidden].invisible")].find((s) => s.textContent?.includes(LINK));

const answer: Story["play"] = async () => {
  await ready();
  const box = byId(doc(), "currency-answer");
  await expect(box).toHaveTextContent(/한 줄 답 · \d{2}-\d{2}( 오전 고시| 한국은행 ECOS)? 기준/);
  await expect(box).toHaveTextContent(/1년 평균(보다 \d+% (낮|높)습니다|과 거의 같습니다)\./);
  const low = within(doc()).getAllByText("1년 최저")[0];
  await expect(rect(box).top).toBeLessThan(rect(low).top);
};
export const Answer: Story = { name: "한 줄 답 · 1년 최저 카드보다 위", play: answer };
export const AnswerPhone: Story = { name: "휴대폰 · 한 줄 답", ...pixel, play: answer };

export const Link: Story = {
  name: "환전 카드 칸 sticky · 물가 링크 · 국기",
  play: async () => {
    await ready();
    await expect(getComputedStyle(byId(doc(), "converter").parentElement!).position).toBe("sticky");
    await expect(link()).toHaveAttribute("href", "/prices/currency/USD");
    await expect(link()).toHaveTextContent(LINK);
    link()!.focus();
    await expect(link()).toHaveFocus();
  },
};

const flag = (code: string): Story => ({
  name: `국기 svg · 이모지 국기 없음 (${code})`,
  beforeEach: onPath(`/currencies/${code}`),
  render: () => <CurrencyPage code={code} />,
  play: async () => {
    await ready();
    const detail = byId(doc(), "currency-kicker");
    await expect(detail.querySelector("svg")).toBeVisible();
    await expect(detail.querySelector("svg title")).toHaveTextContent("국기");
    await expect(/[\u{1F1E6}-\u{1F1FF}]/u.test(doc().innerText)).toBe(false);
  },
});
export const FlagJpy: Story = flag("JPY");
export const FlagEur: Story = flag("EUR");

export const NoLink: Story = {
  name: "링크 없는 통화(BHD) · 숨은 자리는 안 보이고 안 잡힘",
  beforeEach: onPath("/currencies/BHD"),
  render: () => <CurrencyPage code="BHD" />,
  play: async () => {
    await ready();
    await expect(link()).toBeNull();
    await expect(doc().innerText).not.toContain(LINK);
    await expect(within(doc()).queryByRole("link", { name: new RegExp(LINK) })).toBeNull();
    const hidden = hiddenLink()!;
    await expect(getComputedStyle(hidden).visibility).toBe("hidden");
    await expect(hidden.tagName).toBe("SPAN");
    const reached: string[] = [];
    for (let i = 0; i < 120; i++) {
      await userEvent.tab();
      reached.push((document.activeElement as HTMLElement | null)?.innerText ?? "");
    }
    await expect(reached.filter((t) => t.includes("물가 보기") && t.length < 60)).toEqual([]);
  },
};

// 통화를 바꿔 끼우며 같은 칸을 잼
let swap: (code: string) => void = () => {};
function Swap() {
  const [code, setCode] = useState("USD");
  swap = setCode;
  return <CurrencyPage key={code} code={code} />;
}
const gaps: Story["play"] = async () => {
  const rows: Record<string, number[]> = {};
  for (const code of ["USD", "JPY", "EUR", "SAR", "BHD", "KWD", "HKD"]) {
    swap(code);
    await waitFor(() => expect(byId(doc(), "big-rate")).toHaveTextContent(`(${code})`));
    const p = (link() ?? hiddenLink())!.parentElement!;
    // 접힌 칸(휴대폰)은 자리가 없으므로 보이는 이웃과 잼
    const near = (step: "previousElementSibling" | "nextElementSibling") => {
      let e = p[step];
      while (e && !e.checkVisibility()) e = e[step];
      return e;
    };
    const [prev, next] = [near("previousElementSibling"), near("nextElementSibling")];
    rows[code] = [rect(p).height, prev ? rect(p).top - rect(prev).bottom : 0, next ? rect(next).top - rect(p).bottom : 0].map(round);
  }
  for (const [code, r] of Object.entries(rows)) r.forEach((v, i) => expect(Math.abs(v - rows.USD[i]), `${code} 칸 ${i} · ${v} (USD ${rows.USD[i]})`).toBeLessThanOrEqual(1));
};
export const Gaps: Story = { name: "링크 있고 없고 아래 구간 간격 같음", render: () => <Swap />, play: gaps };
export const GapsPhone: Story = { name: "휴대폰 · 링크 아래 구간 간격 같음", globals: at(390), render: () => <Swap />, play: gaps };

const range: Story["play"] = async () => {
  await ready();
  const plane = byId(doc(), "route-plane");
  plane.scrollIntoView({ block: "center" });
  const box = () => rect(plane.parentElement!);
  const center = (el: Element) => (rect(el).left + rect(el).width / 2 - box().left) / box().width;
  await waitFor(() => expect(Math.abs(center(plane) - Number(plane.getAttribute("data-position")))).toBeLessThanOrEqual(0.01), { timeout: 5000 });
  const tick = plane.parentElement!.querySelector("span.bg-fg");
  if (tick) {
    await expect(center(tick)).toBeGreaterThanOrEqual(0);
    await expect(center(tick)).toBeLessThanOrEqual(1);
  }
  await expect(getComputedStyle(plane).left).toBe("0px");
};
export const Range: Story = { name: "범위 카드 · 오늘 점 · 평균 눈금 자리", play: range };
export const RangePhone: Story = { name: "휴대폰 · 범위 카드 점 자리", ...pixel, play: range };

const chart = () => byId(byId(doc(), "year-flow"), "line-chart") as unknown as SVGElement & HTMLElement;
const flow = (minHeight: number): Story["play"] => async () => {
  await ready();
  const svg = chart();
  svg.scrollIntoView({ block: "center" });
  await waitFor(() => expect(svg).toHaveAttribute("data-state", "done"), { timeout: 8000 });
  const mid = (sel: string) => rect(svg.querySelector(sel)!).top + rect(svg.querySelector(sel)!).height / 2;
  const [max, min, ref] = [mid('[data-testid="chart-mark"][data-kind="max"]'), mid('[data-testid="chart-mark"][data-kind="min"]'), mid('[data-testid="chart-ref-label"]')];
  await expect(max).toBeLessThan(min);
  await expect(ref).toBeGreaterThan(max);
  await expect(ref).toBeLessThan(min + 40);

  const b = rect(svg);
  await expect(b.left).toBeGreaterThanOrEqual(-1);
  await expect(b.right).toBeLessThanOrEqual(window.innerWidth + 1);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  const outside = () => [...svg.querySelectorAll("text")].filter((t) => {
    const r = rect(t);
    const box = rect(svg);
    return r.width > 0 && r.height > 0 && (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1);
  }).map((t) => t.textContent);
  // 꼬리표 · 말풍선은 폭을 잰 뒤 제자리로 감
  await waitFor(() => expect(outside()).toEqual([]), { timeout: 6000 });
  // 글 상자(꼬리표 · 말풍선 바탕)끼리만 — 점 · 화살표는 자료에 따라 겹침 (작업 0473)
  const boxes = [...svg.querySelectorAll('[data-testid="chart-mark"] > rect, [data-testid="chart-end-bubble"] > rect')].map(rect);
  await expect(boxes.length).toBeGreaterThanOrEqual(3);
  boxes.forEach((p, i) => boxes.slice(i + 1).forEach((q) => expect(p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom, "글 상자 겹침").toBe(false)));
  await expect(b.height).toBeGreaterThanOrEqual(minHeight);
};
export const Flow: Story = { name: "1년 흐름 · 점 · 점선 관계 · 글 안 겹침", play: flow(360) };
// 640 미만은 휴대폰 모양이라 흐름 그래프는 640 부터 (작업 0523)
export const FlowPhone: Story = { name: "640 · 1년 흐름", ...custom(640), play: flow(260) };

export const Period: Story = {
  name: "기간 탭 누름",
  play: async () => {
    await ready();
    const tabs = within(within(byId(doc(), "year-flow")).getByRole("group", { name: "기간" }));
    for (const name of ["1개월", "1년"]) {
      await userEvent.click(tabs.getByRole("button", { name }));
      await expect(tabs.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    }
  },
};

// 작업 0589 — 지금 보는 기간을 다시 눌러도 그래프가 처음부터 다시 움직이지 않음 (다시 그리기 0)
export const PeriodAgain: Story = {
  name: "지금 기간 다시 누름 · 그래프 그대로",
  beforeEach: () => {
    const motionBack = fullMotion();
    const pathBack = onPath("/currencies/USD")();
    return () => {
      pathBack();
      motionBack();
    };
  },
  play: async () => {
    await ready();
    const flow = byId(doc(), "year-flow");
    const tabs = within(within(flow).getByRole("group", { name: "기간" }));
    const quarter = tabs.getByRole("button", { name: "3개월" });
    await userEvent.click(quarter);
    await expect(quarter).toHaveAttribute("aria-pressed", "true");
    chart().scrollIntoView({ block: "center" });
    await waitFor(() => expect(chart()).toHaveAttribute("data-state", "done"), { timeout: 8000 });
    await new Promise((done) => setTimeout(done, 500));
    const svg = chart();
    let changed = 0;
    const observer = new MutationObserver((list) => (changed += list.length));
    observer.observe(svg, { subtree: true, childList: true, attributes: true });
    for (let i = 0; i < 5; i++) await userEvent.click(quarter);
    await new Promise((done) => setTimeout(done, 500));
    observer.disconnect();
    await expect(chart()).toBe(svg);
    await expect(svg).toHaveAttribute("data-state", "done");
    await expect(changed).toBe(0);
  },
};

// 작업 0617 — 처음 움직임 중에 기간을 이어 눌러도 마지막 기간만 최종 모양으로 · 높이 · 아래 위치 그대로
export const PeriodRapid: Story = {
  name: "처음 움직임 중 기간 이어 누름 → 마지막 기간의 최종 모양",
  globals: at(1280),
  beforeEach: PeriodAgain.beforeEach,
  play: async () => {
    await ready();
    const flow = byId(doc(), "year-flow");
    const tabs = within(within(flow).getByRole("group", { name: "기간" }));
    chart().scrollIntoView({ block: "center" });
    await waitFor(() => expect(chart()).toHaveAttribute("data-state", "playing"), { timeout: 4000 });
    const where = () => [rect(flow).height, rect(flow).bottom + window.scrollY].map(round);
    const before = where();
    const line = () => chart().querySelector('[data-testid="chart-line"]')!;
    const final = async (name: string) => {
      await expect(tabs.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
      await expect(chart().getAttribute("aria-label")).toMatch(new RegExp(`^${name} 흐름`));
      await expect(chart()).toHaveAttribute("data-state", "done");
      for (const e of chart().querySelectorAll("[data-reveal]")) await expect(e.getAttribute("data-reveal")).toBe("1");
      const end = chart().querySelector('[data-testid="chart-end-value"]')!;
      await expect(end.textContent).toBe(end.getAttribute("data-final"));
      await expect(where()).toEqual(before);
    };
    await userEvent.click(tabs.getByRole("button", { name: "1개월" }));
    await final("1개월");
    const month = line().getAttribute("d");
    for (const name of ["3개월", "1년", "1개월"]) await userEvent.click(tabs.getByRole("button", { name }));
    await final("1개월");
    await expect(line().getAttribute("d")).toBe(month);
    await new Promise((done) => setTimeout(done, 500));
    await final("1개월");
  },
};

export const BadAmount: Story = {
  name: "틀린 금액에도 기준일 · 출처 줄 · 밀림 없음",
  play: async () => {
    await ready();
    const card = await inMore("converter");
    const input = byId(card, "converter").querySelector("input")!;
    const note = card.querySelector<HTMLElement>('#converter-note, #converter-sheet-note')!;
    const fill = async (v: string) => {
      await userEvent.clear(input);
      await userEvent.type(input, v);
    };
    const measure = () => [rect(note).height, rect(note).top + window.scrollY].map(round);
    const SOURCE = /\d{2}-\d{2}( 오전 고시)? · (한국수출입은행|한국은행 ECOS|해외 중앙은행 공개 환율)/;
    const alert = () => note.querySelector<HTMLElement>('[role="alert"]')!.innerText.trim();
    await fill("100");
    const ok = measure();
    await expect(note.querySelector("p")).toHaveTextContent(SOURCE);
    await expect(alert()).toBe("");
    for (const bad of ["abc100", "-5"]) {
      await fill(bad);
      await expect(note.querySelector("p")).toHaveTextContent(SOURCE);
      await expect(alert()).toBe("");
      measure().forEach((v, i) => expect(Math.abs(v - ok[i])).toBeLessThanOrEqual(1));
      await expect(overflowX()).toBeLessThanOrEqual(0);
    }
    await fill("100");
    await waitFor(() => expect(byId(card, "converter-remit")).toHaveTextContent(/송금으로 바꾸면 약 [\d,.]+원/));
    await expect(byId(card, "converter")).not.toHaveTextContent("수수료");
  },
};
export const BadAmountPhone: Story = { ...BadAmount, name: "휴대폰 · 틀린 금액에도 기준일 · 출처 줄", ...pixel };

// e2e verdict-lines 에서 옮김 (작업 0510) — 판정 줄 아래 ~ '1년 최저' 덩어리 거리
const PEGGED = ["SAR", "AED", "BHD"];
const OTHERS = ["USD", "JPY", "EUR", "HKD", "KWD", "CNH", "DKK", "BND"];
const verdictGaps: NonNullable<Story["play"]> = async () => {
  await document.fonts.ready;
  const host = byId(doc(), "gap-host");
  const gap: Record<string, number> = {};
  for (const code of [...OTHERS, ...PEGGED]) {
    const back = onPath(`/currencies/${code}`)();
    const root = createRoot(host);
    try {
      root.render(<CurrencyPage code={code} />);
      await waitFor(() => expect(byId(doc(), "currency-answer")).toBeVisible());
      // 기준일 안내 줄은 붙은 뒤 그려짐 — 두 프레임 뒤에 잼
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await expect(overflowX(), `${code} 가로 넘침`).toBeLessThanOrEqual(0);
      const verdict = byId(doc(), "big-rate").nextElementSibling as HTMLElement;
      const card = [...verdict.parentElement!.children].find((c) => c !== verdict && (c as HTMLElement).innerText.includes("1년 최저"))!;
      gap[code] = round(rect(card).top - rect(verdict).bottom);
    } finally {
      root.unmount();
      back();
    }
  }
  for (const code of OTHERS) await expect(Math.abs(gap[code] - gap.USD), `${code} 거리 ${gap[code]} (USD ${gap.USD})`).toBeLessThanOrEqual(1);
  for (const code of PEGGED) await expect(gap[code] - gap.USD, `${code} 은 셋째 줄만큼 더 김`).toBeGreaterThan(14);
};
const hostOnly: Story["render"] = () => <div data-testid="gap-host" />;
export const VerdictGaps: Story = { name: "판정 줄 거리 · 고정 통화만 셋째 줄만큼 김 1280", globals: at(1280), render: hostOnly, play: verdictGaps };
export const VerdictGapsPhone: Story = { name: "판정 줄 거리 · 고정 통화만 셋째 줄만큼 김 390", globals: at(390), render: hostOnly, play: verdictGaps };

// 640 미만: 선 위 글자를 걷고 값을 선 아래 글로 (작업 0517 · #699 · 기준 360 → 640 작업 0523)
const flowBox = () => byId(area("year"), "year-flow");
const mobile = () => byId(flowBox(), "period-mobile");
const visible = (name: string) => flowBox().querySelector(`[data-testid="${name}"]`)?.checkVisibility() ?? false;
const period = (name: string) => within(within(flowBox()).getByRole("group", { name: "기간" })).getByRole("button", { name });
/** 넓은 글꼴 — 글자 폭이 큰 기기에서도 넘치지 않는지 */
function widerFont() {
  const style = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: '*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}' }));
  return () => style.remove();
}
/** 글 조각끼리 겹친 쌍 */
function overlaps(box: Element) {
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  const parts: { text: string; r: DOMRect }[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent?.trim();
    if (!text || !node.parentElement?.checkVisibility() || rect(node.parentElement).width <= 1) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    parts.push(...[...range.getClientRects()].filter((r) => r.width > 0).map((r) => ({ text, r })));
  }
  return parts.flatMap((a, i) => parts.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 2 && b.r.top < a.r.bottom - 2).map((b) => `${a.text} × ${b.text}`));
}
async function mobileFits() {
  await ready();
  await inMore("year"); // 휴대폰은 1년 흐름이 시트 안 (작업 0643)
  const box = mobile();
  await expect(box).toBeVisible();
  await expect(visible("line-chart")).toBe(false);
  // 숨긴 쪽은 display none 이라 낭독 · 초점 순서에서 빠짐
  const gone = (el: Element | null) => {
    for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).display === "none") return true;
    return false;
  };
  await expect(gone(flowBox().querySelector('[data-testid="line-chart"]'))).toBe(true);
  await expect(box).toHaveTextContent("일별 매매기준율");
  await expect(box).toHaveTextContent(/지금 · \d{2}-\d{2}/);
  await expect(box).toHaveTextContent(/처음보다 [+-]\d+\.\d%|거의 그대로/);
  const stats = byId(box, "period-mobile-stats");
  await expect(stats.innerText.replace(/\s+/g, " ")).toMatch(/최고 .*\d.*평균 .*\d.*최저 .*\d/);
  // 선 · 점 그림은 꾸밈
  const drawings = [...box.querySelectorAll("svg")];
  await expect(drawings.length).toBeGreaterThanOrEqual(1);
  for (const svg of drawings) await expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
  await waitFor(() => expect(spill(flowBox())).toEqual([]));
  // 줄을 꺾지 않는 글은 상자는 안에 있어도 글자가 넘칠 수 있음 (그림만 든 칸은 점이 가장자리에 걸침)
  const clipped = [...flowBox().querySelectorAll<HTMLElement>("h2, p, li, div, dl, dt, dd, span")].filter((e) => e.textContent?.trim() && e.checkVisibility() && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
  await expect(clipped).toEqual([]);
  await expect(overlaps(box)).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
}
const narrow = (width: number, code: string, wide = false): Story => ({
  name: `${width}${wide ? " 넓은 글꼴" : ""} · ${code} 흐름 · 선 아래 값 글 · 겹침 · 넘침 없음`,
  ...custom(width),
  beforeEach: () => {
    const back = onPath(`/currencies/${code}`)();
    const font = wide ? widerFont() : null;
    return () => {
      font?.();
      back();
    };
  },
  render: () => <CurrencyPage code={code} />,
  play: mobileFits,
});
export const FlowNarrow270: Story = narrow(270, "USD");
export const FlowNarrow320: Story = narrow(320, "JPY");
export const FlowNarrow359: Story = narrow(359, "USD");
export const FlowNarrowWideUsd: Story = narrow(270, "USD", true);
export const FlowNarrowWideJpy: Story = narrow(270, "JPY", true);
export const FlowNarrow390: Story = narrow(390, "USD");
export const FlowNarrow440: Story = narrow(440, "JPY");
export const FlowNarrow600: Story = narrow(600, "JPY");
export const FlowNarrow639: Story = narrow(639, "USD");
export const FlowNarrowWide440: Story = narrow(440, "JPY", true);
// 칸 폭만 바꾸므로 글 크기는 화면 폭 기준이 그대로 — 화면 폭 구간마다 따로 비교 (탭 셋 · 100 단위 통화 포함)
const sameHeight = (base: number, screens: number[]): Story["play"] => async () => {
  await mobileFits();
  const section = flowBox();
  const full = rect(section).width;
  const heights: number[] = [];
  for (const screen of screens) {
    section.style.width = `${full - (base - screen)}px`;
    for (const name of ["1개월", "3개월", "1년"]) {
      await userEvent.click(period(name));
      await waitFor(() => expect(period(name)).toHaveAttribute("aria-pressed", "true"));
      await expect(mobile()).toHaveTextContent(new RegExp(`${name} 처음보다|거의 그대로`));
      for (const row of mobile().querySelectorAll("p")) await expect(lines(row), row.textContent ?? "").toBe(1);
      heights.push(Math.round(rect(mobile()).height));
    }
  }
  section.style.width = "";
  await expect(heights, heights.join(" · ")).toEqual(heights.map(() => heights[0]));
};
const jpy = (width: number, screens: number[]): Story => ({ ...narrow(width, "JPY"), name: `${screens[0]} ~ ${width} · JPY 기간 · 폭을 바꿔도 흐름 칸 높이 같음`, play: sameHeight(width, screens) });
export const FlowNarrowHeight: Story = { name: "360 미만 · 기간 · 폭을 바꿔도 흐름 칸 높이 같음", ...custom(359), play: sameHeight(359, [270, 320, 359]) };
export const FlowNarrowHeightPhone: Story = jpy(639, [360, 390, 440, 600, 639]);
// 같은 폭에서 통화를 바꿔도(USD 값 글 · JPY 100엔 단위 · EUR) 흐름 칸 높이 같음 (탭 셋 포함)
const sameAcrossCurrencies: Story["play"] = async () => {
  await mobileFits();
  const heights: Record<string, number> = {};
  for (const code of ["USD", "JPY", "EUR"]) {
    swap(code);
    await waitFor(() => expect(byId(doc(), "big-rate")).toHaveTextContent(`(${code})`));
    await mobileFits();
    for (const name of ["1개월", "3개월", "1년"]) {
      await userEvent.click(period(name));
      await waitFor(() => expect(period(name)).toHaveAttribute("aria-pressed", "true"));
      await expect(mobile()).toHaveTextContent(new RegExp(`${name} 처음보다|거의 그대로`));
      heights[`${code} ${name}`] = Math.round(rect(flowBox()).height);
    }
  }
  const first = Object.values(heights)[0];
  await expect(heights, JSON.stringify(heights)).toEqual(Object.fromEntries(Object.keys(heights).map((k) => [k, first])));
};
const swapAt = (width: number): Story => ({
  name: `${width} · 통화(USD · JPY · EUR) · 기간을 바꿔도 흐름 칸 높이 같음`,
  ...custom(width),
  render: () => <Swap />,
  play: sameAcrossCurrencies,
});
export const FlowCurrencyHeight390: Story = swapAt(390);
export const FlowCurrencyHeight639: Story = swapAt(639);
// 탭 · 통화를 바꿔도 카드(흐름 칸 아래)가 움직이지 않음 — 폭 나누기는 CSS 만
export const FlowNarrowStable: Story = {
  name: "390 · 기간 탭을 바꿔도 흐름 칸 · 아래 요소 위치 같음",
  globals: at(390),
  play: async () => {
    await mobileFits();
    const below = () => rect(flowBox()).bottom + window.scrollY;
    const [h, y] = [Math.round(rect(flowBox()).height), Math.round(below())];
    for (const name of ["1개월", "3개월", "1년"]) {
      await userEvent.click(period(name));
      await waitFor(() => expect(period(name)).toHaveAttribute("aria-pressed", "true"));
      await expect([Math.round(rect(flowBox()).height), Math.round(below())]).toEqual([h, y]);
    }
  },
};
async function graphKept() {
  await ready();
  await expect(visible("line-chart")).toBe(true);
  await expect(visible("period-mobile")).toBe(false);
  await expect(overflowX()).toBeLessThanOrEqual(0);
}
export const FlowGraph640: Story = { name: "640 · 흐름 그래프 그대로 · 휴대폰 모양 없음", ...custom(640), play: graphKept };
export const FlowGraph768: Story = { name: "768 · 흐름 그래프 그대로 · 휴대폰 모양 없음", globals: at(768), play: graphKept };

// 작업 0592 (#840) — 고시 기준 문구 줄은 휴대폰 폭에서 한 줄 (출처 셋) · 넘친 줄을 모아 한 번에 알림
const noticeLines = (code: string, width: 270 | 320 | 390, want: [string, string], source?: "frankfurter"): Story => ({
  name: `${width} · ${source ?? code} 고시 기준 줄이 한 줄`,
  globals: at(width),
  beforeEach: onPath(`/currencies/${code}`),
  render: () => <CurrencyPage code={code} source={source} />,
  play: async () => {
    await ready();
    await document.fonts.ready;
    const label = byId(doc(), "currency-answer").querySelector("p")!;
    const card = await inMore("converter");
    const line = card.querySelector('#converter-note, #converter-sheet-note')!.querySelector("p")!;
    const notice = byId(card, "converter-notice");
    await expect(label).toHaveTextContent(want[0]);
    await expect(line).toHaveTextContent(want[1]);
    await expect(notice).toHaveTextContent("실시간 시세 미반영");
    await expect(line).not.toHaveTextContent("매매기준율");
    const wrapped = Object.entries({ label, line, notice }).filter(([, el]) => lines(el) !== 1).map(([key, el]) => `${key} ${lines(el)}줄: ${el.textContent}`);
    await expect(wrapped).toEqual([]);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
const KOREAEXIM: [string, string] = ["12-04 오전 고시 기준", "12-04 오전 고시 · 한국수출입은행"];
const ECOS_WORDS: [string, string] = ["12-04 한국은행 ECOS 기준", "12-04 · 한국은행 ECOS"];
const PUBLIC: [string, string] = ["12-04 기준", "12-04 · 해외 중앙은행 공개 환율"];
export const Notice270 = noticeLines("USD", 270, KOREAEXIM);
export const Notice320 = noticeLines("USD", 320, KOREAEXIM);
export const Notice390 = noticeLines("USD", 390, KOREAEXIM);
export const NoticeEcos270 = noticeLines("VND", 270, ECOS_WORDS);
export const NoticeEcos320 = noticeLines("VND", 320, ECOS_WORDS);
export const NoticeEcos390 = noticeLines("VND", 390, ECOS_WORDS);
export const NoticePublic270 = noticeLines("USD", 270, PUBLIC, "frankfurter");
export const NoticePublic320 = noticeLines("USD", 320, PUBLIC, "frankfurter");
export const NoticePublic390 = noticeLines("USD", 390, PUBLIC, "frankfurter");

// 작업 0619 — 첫 질문의 결론은 어느 기간을 본 판단인지 함께 · 좁은 폭에서도 한 줄
const firstVerdict: Story["play"] = async () => {
  await ready();
  await document.fonts.ready;
  const verdict = await waitFor(() => within(doc()).getByText(/^최근 \d+일 중 (싼 편|보통|비싼 편)입니다\.$/));
  // 작업 0641: 휴대폰은 질문이 모두 닫힌 채 시작 — 눌러 연 뒤에 답의 줄 수를 봄
  const question = verdict.closest("details")!;
  await expect(question.open).toBe(false);
  question.querySelector("summary")!.scrollIntoView({ block: "center" });
  await userEvent.click(question.querySelector("summary")!);
  await waitFor(() => expect(verdict).toBeVisible());
  verdict.scrollIntoView({ block: "center" });
  await waitFor(() => expect(lines(verdict)).toBe(1));
  await expect(overflowX()).toBeLessThanOrEqual(0);
};
export const FirstVerdict270: Story = { name: "270 · 첫 질문 결론 — 기간과 함께 한 줄", globals: at(270), play: firstVerdict };
export const FirstVerdict320: Story = { name: "320 · 첫 질문 결론 — 기간과 함께 한 줄", ...custom(320), play: firstVerdict };
export const FirstVerdict390: Story = { name: "390 · 첫 질문 결론 — 기간과 함께 한 줄", globals: at(390), play: firstVerdict };
