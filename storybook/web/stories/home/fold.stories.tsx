// 접은 폴드 270 폭 — 홈의 범례 · 고른 곳 숫자 칸 · 안내판 (작업 0511 · #666 2 · 5 · 6번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { byId, lines, overflowX, rect, spill } from "../_play/page";
import { at } from "../_play/viewport";
import { HomePage, onDefaultHero, onHome } from "./page";

const meta = {
  title: "운영/home/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  beforeEach: onHome,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const distinct = (values: number[]) => new Set(values.map((v) => Math.round(v))).size;

const legend = async () => {
  await waitFor(() => expect(id("year-section")).toBeInTheDocument());
  id("year-section").scrollIntoView();
  await waitFor(() => expect(id("year-legend-now")).toBeVisible());
  return [...id("year-legend-now").parentElement!.children] as HTMLElement[];
};

export const Legend: Story = {
  name: "항공료 범례 · 같은 너비 두 칸",
  play: async () => {
    const items = await legend();
    await expect(items).toHaveLength(4);
    await expect(distinct(items.map((e) => rect(e).left))).toBe(2);
    await expect(distinct(items.map((e) => rect(e).top))).toBe(2);
    await expect(distinct(items.map((e) => rect(e).width))).toBe(1);
    for (const item of items) await expect(lines(item), item.textContent!).toBe(1);
  },
};

export const LegendWide: Story = {
  name: "1280 · 항공료 범례 한 줄 그대로",
  globals: at(1280),
  play: async () => {
    const items = await legend();
    await expect(distinct(items.map((e) => rect(e).top))).toBe(1);
  },
};

const board = async () => {
  await waitFor(() => expect(id("hero-carousel")).toBeVisible());
  await userEvent.click(document.querySelector<HTMLElement>('[data-testid="hero-tab"][data-slide="board"]')!);
  await waitFor(() => expect(document.querySelector<HTMLElement>('[data-testid="hero-slide"][data-active="true"]')?.dataset.slide).toBe("board"));
};

export const Board: Story = {
  name: "인천 출발 안내판 · 도시 이름 한 줄 · 오른쪽 칸 안 잘림",
  play: async () => {
    await board();
    await waitFor(() => expect(id("sea-board")).toBeVisible());
    const rows = [...document.querySelectorAll<HTMLElement>('[data-testid="sea-board-row"]')];
    await expect(rows).toHaveLength(6);
    for (const city of id("sea-board").querySelectorAll(".sb-city")) await expect(lines(city), city.textContent!).toBe(1);
    await waitFor(() => expect(spill(id("sea-board"))).toEqual([]));
    await expect(rect(id("sea-board")).right).toBeLessThanOrEqual(window.innerWidth + 0.5);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

const facts = async () => {
  await waitFor(() => expect(id("hero-facts")).toBeInTheDocument());
  id("hero-facts").scrollIntoView({ block: "center" });
  const chip = [...document.querySelectorAll<HTMLElement>('[data-testid="hero-chip"]')].find((e) => e.textContent!.includes("도쿄"))!;
  await userEvent.click(chip);
  await waitFor(() => expect(id("hero-facts-title")).toHaveTextContent("일본 도쿄"));
};
const cells = () => [...id("hero-facts").querySelector(".facts-st")!.children] as HTMLElement[];

export const Facts: Story = {
  name: "고른 곳 숫자 칸 · 이름 안 잘림 · 카드 안 · 두 줄",
  beforeEach: onDefaultHero,
  play: async () => {
    await facts();
    await expect(lines(id("hero-facts-title"))).toBe(1);
    await waitFor(() => expect(spill(id("hero-facts"))).toEqual([]));
    await expect(distinct(cells().map((e) => rect(e).top))).toBeGreaterThanOrEqual(2);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

export const FactsWide: Story = {
  name: "1280 · 숫자 칸 한 줄 그대로",
  globals: at(1280),
  beforeEach: onDefaultHero,
  play: async () => {
    await facts();
    await expect(distinct(cells().map((e) => rect(e).top))).toBe(1);
  },
};
