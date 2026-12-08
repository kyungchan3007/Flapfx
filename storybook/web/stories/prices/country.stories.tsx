// 나라 페이지 요약 칸 · 예산 카드 — e2e country-summary 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { colorIn } from "../_play/color";
import { byId, overflowX, rect, round } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";
import { Country, onPrices } from "./page";

const meta = {
  title: "운영/prices/나라 페이지",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPrices("/prices/JPN"),
  render: () => <Country code="JPN" />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const ready = () => waitFor(() => expect(id("budget")).toBeVisible());
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
const top = (el: Element) => rect(el).top + window.scrollY;
const budget = () => within(id("budget"));
const daily = () => within(doc()).getByLabelText("한국에서 하루 쓰는 돈 (원)");
const nation = () => budget().getByLabelText<HTMLSelectElement>("나라");
async function fill(el: HTMLElement, value: string) {
  await userEvent.clear(el);
  await userEvent.type(el, value);
}
const same = async (a: number[], b: number[]) => {
  for (const [i, v] of a.entries()) await expect(Math.abs(v - b[i]), `칸 ${i}: ${v} · ${b[i]}`).toBeLessThanOrEqual(1);
};
const read = () => [top(id("next-card")), top(id("country-facts")), rect(id("country-facts")).height].map(round);

export const Typing: Story = {
  name: "일본 · 입력 · 나라 바꿈에도 요약 칸 · 아래 자리",
  play: async () => {
    await ready();
    const before = read();
    const cardEnd = rect(id("budget")).bottom + window.scrollY;
    await fill(daily(), "250000");
    await fill(within(doc()).getByLabelText("일수"), "7");
    await userEvent.selectOptions(nation(), "태국");
    await expect(id("budget-total")).toBeVisible();
    await frame();
    await same(read(), before);
    await expect(Math.abs(rect(id("budget")).bottom + window.scrollY - cardEnd)).toBeLessThanOrEqual(200);
  },
};
export const TypingVietnam: Story = {
  name: "베트남 · 입력 전후 자리",
  beforeEach: onPrices("/prices/VNM"),
  render: () => <Country code="VNM" />,
  play: async () => {
    await ready();
    const before = read();
    await fill(daily(), "300000");
    await fill(within(doc()).getByLabelText("일수"), "9");
    await frame();
    await same(read(), before);
  },
};

export const Switch: Story = {
  name: "일본 → 태국 → 마카오 · 입력 · 왼쪽 끝 · 아래 자리",
  play: async () => {
    await ready();
    const measure = () => [top(daily()), top(nation()), top(id("next-card")), rect(id("country-facts")).bottom + window.scrollY].map(round);
    const before = measure();
    for (const label of ["태국", "마카오"]) {
      await userEvent.selectOptions(nation(), label);
      await frame();
      await same(measure(), before);
    }
  },
};

const columns: NonNullable<Story["play"]> = async () => {
    await ready();
    const h1 = document.querySelector("#main h1")!;
    await waitFor(() => expect(rect(id("country-facts")).top).toBeGreaterThanOrEqual(rect(h1).bottom - 1));
    const [facts, card] = [rect(id("country-facts")), rect(id("budget"))];
    await expect(facts.right).toBeLessThanOrEqual(card.left + 1);
    const gap = card.bottom - facts.bottom;
    await expect(gap, `카드 − 왼쪽 끝 ${gap}`).toBeLessThanOrEqual(24);
    await expect(gap).toBeGreaterThanOrEqual(-140);
    await expect(card.height).toBeLessThanOrEqual(660);
    let last = card.top;
    for (const c of id("budget").querySelectorAll("*")) {
      const b = rect(c);
      if (b.height > 0 && b.width > 0 && getComputedStyle(c).visibility !== "hidden") last = Math.max(last, b.bottom);
    }
    await expect(card.bottom - last).toBeLessThanOrEqual(48);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  };
export const Columns: Story = { name: "일본 1024 · 두 칸 아래 끝", ...custom(1024), play: columns };
export const Columns1124: Story = { name: "일본 1124 · 두 칸 아래 끝", ...custom(1124), play: columns };
export const Columns1280: Story = { name: "일본 1280 · 두 칸 아래 끝", ...custom(1280), play: columns };
export const Columns1440: Story = { name: "일본 1440 · 두 칸 아래 끝", ...custom(1440), play: columns };
export const ColumnsVnm1024: Story = { name: "베트남 1024 · 두 칸 아래 끝", ...custom(1024), beforeEach: onPrices("/prices/VNM"), render: () => <Country code="VNM" />, play: columns };
export const ColumnsVnm1124: Story = { name: "베트남 1124 · 두 칸 아래 끝", ...custom(1124), beforeEach: onPrices("/prices/VNM"), render: () => <Country code="VNM" />, play: columns };
export const ColumnsVnm1280: Story = { name: "베트남 1280 · 두 칸 아래 끝", ...custom(1280), beforeEach: onPrices("/prices/VNM"), render: () => <Country code="VNM" />, play: columns };
export const ColumnsVnm1440: Story = { name: "베트남 1440 · 두 칸 아래 끝", ...custom(1440), beforeEach: onPrices("/prices/VNM"), render: () => <Country code="VNM" />, play: columns };

export const OneColumn: Story = {
  name: "900 한 칸 · 요약 칸이 카드 위에서 끝남",
  ...custom(900),
  play: async () => {
    await ready();
    await waitFor(() => expect(rect(id("country-facts")).bottom).toBeLessThanOrEqual(rect(id("budget")).top + 1));
  },
};

export const MoreCountries: Story = {
  name: "아래 '다른 나라' 테두리 버튼 · 44",
  play: async () => {
    await ready();
    const link = id("more-countries");
    const style = getComputedStyle(link);
    await expect(style.borderTopStyle).toBe("solid");
    await expect(parseFloat(style.borderTopWidth)).toBeGreaterThanOrEqual(1);
    await expect(style.borderTopColor).not.toBe(colorIn(doc(), "transparent"));
    await expect(rect(link).height).toBeGreaterThanOrEqual(44);
  },
};
export const TypingPhone: Story = { ...Typing, name: "휴대폰 · 일본 · 입력 · 나라 바꿈에도 자리 그대로", ...pixel };

// e2e country-summary 에서 옮김 (작업 0510) — 서버 첫 그림 · 붙은 뒤 · 입력 뒤의 자리가 같음
export const HydrateVietnam: Story = {
  name: "베트남 · 붙기 전 → 붙고 입력한 뒤 요약 칸 · 아래 구역 자리 같음",
  beforeEach: onPrices("/prices/VNM"),
  render: () => <div data-testid="ssr-host" />,
  play: async () => {
    const host = id("ssr-host");
    host.innerHTML = renderToString(<Country code="VNM" />);
    await document.fonts.ready;
    await frame();
    const early = read();
    const errors: string[] = [];
    const root = hydrateRoot(host, <Country code="VNM" />, { onRecoverableError: (e) => void errors.push(String(e).slice(0, 200)) });
    try {
      await waitFor(() => expect(Object.keys(id("budget")).some((k) => k.startsWith("__reactFiber$"))).toBe(true));
      await fill(daily(), "300000");
      await fill(within(doc()).getByLabelText("일수"), "9");
      await expect(daily()).toHaveValue("300,000");
      await frame();
      await same(read(), early);
      await expect(errors).toEqual([]);
    } finally {
      root.unmount();
    }
  },
};
