// 통화 상세 — 한 줄 답 · 국기 · 환전 카드 · 물가 링크 · 범위 카드 · 1년 흐름 · e2e link-one · currency-answer-faq · currency-chart 들에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { byId, overflowX, rect, round } from "../_play/page";
import { at, pixel } from "../_play/viewport";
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
  await expect(box).toHaveTextContent(/한 줄 답 · \d{4}-\d{2}-\d{2} 기준/);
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
    rows[code] = [rect(p).height, rect(p).top - rect(p.previousElementSibling!).bottom, p.nextElementSibling ? rect(p.nextElementSibling).top - rect(p).bottom : 0].map(round);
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
export const FlowPhone: Story = { name: "휴대폰 · 1년 흐름", ...pixel, play: flow(260) };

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

export const BadAmount: Story = {
  name: "틀린 금액에도 기준일 · 출처 줄 · 밀림 없음",
  play: async () => {
    await ready();
    const input = byId(doc(), "converter").querySelector("input")!;
    const note = document.getElementById("converter-note")!;
    const fill = async (v: string) => {
      await userEvent.clear(input);
      await userEvent.type(input, v);
    };
    const measure = () => [rect(note).height, rect(note).top + window.scrollY].map(round);
    const SOURCE = /매매기준율 · \d{4}-\d{2}-\d{2} · (한국수출입은행|Frankfurter)/;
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
    await waitFor(() => expect(byId(doc(), "converter-remit")).toHaveTextContent(/송금으로 바꾸면 약 [\d,.]+원/));
    await expect(byId(doc(), "converter")).not.toHaveTextContent("수수료");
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
