// 바닥 환율 띠 흐름 — e2e rate-ticker "움직임" 에서 옮김 (작업 0510) · 흐름은 멈춰 놓고 원하는 시각으로 옮겨 봄
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import type { TickerItem } from "@/shared/ticker/ticker";
import { fullMotion, reducedMedia } from "../_play/motion";
import { at } from "../_play/viewport";

const items: TickerItem[] = ["JPY", "USD", "EUR", "CNH", "GBP", "THB", "VND", "TWD", "HKD", "SGD", "AUD", "CAD"].map((code) => ({ code, href: `#${code}`, flag: "US", name: `통화 ${code}`, amount: "1,385원", signal: "cheap", signalText: "낮음" }));

const meta = {
  title: "운영/ticker/띠 흐름",
  parameters: { layout: "fullscreen", a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } } },
  globals: at(1280),
  render: () => <FixedTicker items={items} date="12.03" />,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const one = (s: string) => document.querySelector<HTMLElement>(s)!;
const x = () => new DOMMatrix(getComputedStyle(one(".rt-track")).transform).m41;
const flow = () => one(".rt-track").getAnimations()[0];

export const Flow: Story = {
  name: "초당 30~55px 왼쪽으로 · 같은 줄 두 벌이 이어짐",
  beforeEach: fullMotion,
  play: async () => {
    await waitFor(() => expect(flow()).toBeDefined());
    const anim = flow();
    anim.pause();
    anim.currentTime = 1000;
    const a = x();
    anim.currentTime = 2000;
    await expect(a - x()).toBeGreaterThan(30);
    await expect(a - x()).toBeLessThan(55);
    const rows = [...one(".rt-track").querySelectorAll("ul.rt-row")].map((r) => r.getBoundingClientRect().width);
    await expect(rows).toHaveLength(2);
    await expect(Math.abs(rows[0] - rows[1])).toBeLessThanOrEqual(1);
    await expect(one(".rt-track").getBoundingClientRect().width).toBeGreaterThanOrEqual(rows[0] + rows[1] - 2);
    await expect(anim.effect!.getTiming().iterations).toBe(Infinity);
  },
};

export const Hover: Story = {
  name: "마우스를 올리면 멈춤 · 떼면 다시 흐름",
  beforeEach: fullMotion,
  play: async () => {
    // 실제 마우스는 테스트 실행기(vitest)에만 있음 — 스토리북 화면에서는 건너뜀
    if (!("__vitest_browser__" in window)) return;
    const { userEvent } = await import("vitest/browser");
    await waitFor(() => expect(flow()).toBeDefined());
    await userEvent.hover(one(".rt-view"));
    await waitFor(() => expect(getComputedStyle(one(".rt-track")).animationPlayState).toBe("paused"));
    await userEvent.unhover(one(".rt-view"));
    await waitFor(() => expect(getComputedStyle(one(".rt-track")).animationPlayState).toBe("running"));
  },
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 흐르지 않고 가로 스크롤(첫 항목부터)",
  beforeEach: () => reducedMedia(true),
  play: async () => {
    await expect(getComputedStyle(one(".rt-track")).animationName).toBe("none");
    const view = one(".rt-view");
    await expect(["auto", "scroll"]).toContain(getComputedStyle(view).overflowX);
    await expect(view.scrollWidth).toBeGreaterThan(view.clientWidth);
    await expect(view.scrollLeft).toBe(0);
  },
};
