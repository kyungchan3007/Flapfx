// 나타나기 모션이 있는 줄 · 칸이 투명한 채 초점을 받지 않음 · 모션은 그대로 — e2e focus-reveal 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { fullMotion } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { HomePage, onHome } from "./page";

const meta = {
  title: "운영/home/나타나기 · 초점",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: () => {
    const back = [onHome(), fullMotion()];
    return () => back.reverse().forEach((f) => f());
  },
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const opacity = (el: Element) => {
  let o = 1;
  for (let a: Element | null = el; a; a = a.parentElement) o *= Number(getComputedStyle(a).opacity);
  return o;
};
const ready = async () => {
  await waitFor(() => expect(id("hero-carousel")).toBeVisible());
  await document.fonts.ready;
};

export const DestinationTab: Story = {
  name: "도착지 줄 — Tab 만으로 모든 줄에 닿고 · 보이며 · 카드 높이 그대로",
  play: async () => {
    await ready();
    await finishAnimations();
    const list = id("dest-list");
    const links = [...list.querySelectorAll("a[href]")];
    await expect(links.length).toBeGreaterThan(0);
    const before = rect(list).height;
    const keyboard = (await import("vitest/browser")).userEvent;
    const seen = new Set<number>();
    for (let i = 0; i < 120 && seen.size < links.length; i++) {
      await keyboard.tab();
      const at = links.indexOf(document.activeElement!);
      if (at < 0) continue;
      seen.add(at);
      await waitFor(() => expect(list).toHaveAttribute("data-state", "final"));
      await waitFor(() => expect(opacity(document.activeElement!)).toBe(1));
    }
    await expect(seen.size).toBe(links.length);
    await expect(Math.abs(rect(list).height - before)).toBeLessThanOrEqual(0.5);
  },
};

export const ScrollReveal: Story = {
  name: "마우스로 보면 나타나기 모션이 그대로 — 홈 항공료 그래프 구간",
  play: async () => {
    await ready();
    window.scrollTo(0, 0);
    await finishAnimations();
    const link = id("year-link");
    await expect(link.getAnimations()).toHaveLength(0);
    link.scrollIntoView({ block: "center", behavior: "instant" });
    await waitFor(() => expect(link.getAnimations().length).toBeGreaterThan(0), { interval: 20 });
    await finishAnimations(link.getAnimations());
    await expect(Number(getComputedStyle(link).opacity)).toBe(1);
    // 같이 나타나던 다른 칸도 끝 상태로 — 접근성 검사가 중간 색을 재지 않게
    await finishAnimations();
  },
};

export const LoadFocus: Story = {
  name: "첫 장 — 로드 모션 중 초점이 간 칸은 바로 보임",
  play: async () => {
    const rises = [...document.querySelectorAll<HTMLElement>('[data-testid="hero-slide"][data-active="true"] .hp-rise')].filter((el) => el.querySelector("a[href],button,input"));
    await expect(rises.length).toBeGreaterThanOrEqual(2);
    const bad: string[] = [];
    for (const [i, rise] of rises.entries()) {
      const target = rise.querySelector<HTMLElement>("a[href],button,input")!;
      target.focus();
      await new Promise((r) => requestAnimationFrame(r));
      if (opacity(target) < 0.99) bad.push(`${i}번째 ${opacity(target).toFixed(2)}`);
    }
    await expect(bad).toEqual([]);
  },
};

export const LoadMotion: Story = {
  name: "첫 장 — 초점이 없으면 로드 모션은 그대로",
  play: async () => {
    const running = () => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "hp-rise" && a.playState === "running").length;
    await waitFor(() => expect(running()).toBeGreaterThan(0), { interval: 10 });
  },
};
