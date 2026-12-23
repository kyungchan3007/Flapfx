// 접은 폴드 270 폭 — 홈의 범례 · 고른 곳 숫자 칸 · 안내판 (작업 0511 · #666 2 · 5 · 6번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { openMore } from "../_play/more";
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
  // 휴대폰은 12달 구역이 접혀 "항공료가 싼 달" 시트 안에서 봄 (작업 0642)
  const root = window.innerWidth < 640 ? await openMore("year") : document.body;
  const now = byId(root, "year-legend-now");
  await waitFor(() => expect(now).toBeVisible());
  return [...now.parentElement!.children] as HTMLElement[];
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

const rows = async () => {
  await waitFor(() => expect(id("dest-list")).toBeInTheDocument());
  id("dest-list").scrollIntoView();
  await waitFor(() => expect(id("dest-list")).toHaveAttribute("data-state", "final"), { timeout: 8000 });
  return [...document.querySelectorAll<HTMLElement>('[data-testid="dest-row"]')].map((row) => {
    const city = row.querySelector<HTMLElement>('[data-testid="dest-city"]')!;
    const rate = row.querySelector<HTMLElement>('[data-testid="dest-rate"]')!;
    return { row, city, name: city.parentElement!.parentElement!, money: rate.parentElement! };
  });
};

export const Destinations: Story = {
  name: "환전 타이밍 줄 · 도시 이름 한 줄 · 금액 묶음은 아래 줄",
  play: async () => {
    const all = await rows();
    // 휴대폰은 도착지 두 곳만 보임 (작업 0642)
    const list = all.filter(({ row }) => row.checkVisibility());
    await expect(list).toHaveLength(Math.min(all.length, 2));
    for (const { row, city, name, money } of list) {
      await expect(lines(city), city.textContent!).toBe(1);
      await expect(rect(money).top).toBeGreaterThanOrEqual(rect(name).bottom - 1);
      // 눈금 끝의 점은 줄 밖에 걸치는 것이 원래 모양 — 두 글 묶음만 확인
      for (const box of [name, money]) await expect([...spill(box), rect(box).right > rect(row).right + 1 ? "줄 밖" : null].filter(Boolean)).toEqual([]);
    }
  },
};

export const DestinationsWide: Story = {
  name: "1280 · 환전 타이밍 줄은 한 줄 배치 그대로",
  globals: at(1280),
  play: async () => {
    for (const { name, money } of await rows()) {
      await expect(rect(money).top).toBeLessThan(rect(name).bottom);
      await expect(rect(money).left).toBeGreaterThan(rect(name).right);
    }
  },
};
