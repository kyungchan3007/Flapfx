import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import type { TickerItem } from "@/shared/ticker/ticker";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import { colorIn } from "../_play/color";
import { fullMotion, reducedMedia } from "../_play/motion";
import { at } from "../_play/viewport";

const meta = { title: "운영/ticker/FixedTicker" } satisfies Meta;
export default meta;

type Story = StoryObj;

// color-contrast · #551 시안 대기 — 흰 금액이 옅은 유리 위(대비 1.42) · 이 파일의 띠를 그리는 스토리에서 이 규칙 하나만 끔 (다른 규칙은 계속 막음)
const GLASS = { a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } } };

const items: TickerItem[] = [
  { code: "JPY", href: "#jpy", flag: "JP", name: "일본 엔 100", amount: "912원", signal: "cheap", signalText: "낮음" },
  { code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" },
];

// 바닥 띠 모양: 바닥 고정 · 높이 40(휴대폰 38) · 윗선 1px · 바탕 · 라벨 테두리 없음 · 글자 크기 · 색 · 메뉴(50) · 시트(70)보다 아래
const fixedShape = (height: number): Story["play"] => async ({ canvasElement }) => {
  const t = within(canvasElement).getByRole("region", { name: "오늘 환율" });
  const box = t.getBoundingClientRect();
  const cs = getComputedStyle(t);
  await expect(cs.position).toBe("fixed");
  await expect(Math.abs(box.bottom - window.innerHeight)).toBeLessThanOrEqual(1);
  await expect(Math.abs(box.height - height)).toBeLessThanOrEqual(1);
  await expect(Number(cs.zIndex)).toBeLessThan(50);
  await expect(cs.borderTopWidth).toBe("1px");
  await expect(cs.borderTopStyle).toBe("solid");
  await expect(cs.backgroundColor).toBe(colorIn(t, "var(--hav-ticker-glass-bg)"));
  await expect(cs.textShadow).toBe("none");
  const style = (selector: string) => getComputedStyle(t.querySelector(selector)!);
  const chip = style(".rt-chip");
  await expect(chip.borderTopWidth === "0px" || chip.borderTopStyle === "none").toBe(true);
  await expect(chip.backgroundColor).toBe(colorIn(t, "transparent"));
  await expect(parseFloat(chip.fontSize)).toBeGreaterThanOrEqual(12);
  const label = colorIn(t, "var(--hav-ticker-label)");
  await expect(chip.color).toBe(label);
  const name = style(".rt-name");
  await expect([parseFloat(name.fontSize), name.fontWeight, name.color]).toEqual([12.5, "500", colorIn(t, "var(--hav-ticker-name)")]);
  const amount = style(".rt-amount");
  await expect([parseFloat(amount.fontSize), amount.fontWeight, amount.color]).toEqual([13, "700", colorIn(t, "var(--hav-ticker-amount)")]);
  const small = [...t.querySelectorAll(".rt-label, .rt-chip, .rt-name, .rt-amount, .rt-sig")].filter((e) => (e.textContent ?? "").trim() && parseFloat(getComputedStyle(e).fontSize) < 12);
  await expect(small).toHaveLength(0);
};

export const Default: Story = {
  name: "기본",
  globals: at(1280),
  parameters: GLASS,
  render: () => <FixedTicker items={items} date="12.03" />,
  play: fixedShape(40),
};
export const Phone: Story = {
  ...Default,
  name: "휴대폰 · 띠와 여백 없음 (작업 0641)",
  globals: at(390),
  play: async () => {
    const t = await waitFor(() => {
      const el = document.querySelector('[data-testid="rate-ticker"]');
      if (!el) throw new Error("띠 없음");
      return el;
    });
    await expect(t).not.toBeVisible();
    await expect(document.querySelector(".rt-spacer")!.getBoundingClientRect().height).toBe(0);
  },
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FixedTicker items={[]} date={null} />,
};

// 바닥 환율 띠 흐름 — e2e rate-ticker "움직임" 에서 옮김 (작업 0510) · 흐름은 멈춰 놓고 원하는 시각으로 옮겨 봄
const many: TickerItem[] = ["JPY", "USD", "EUR", "CNH", "GBP", "THB", "VND", "TWD", "HKD", "SGD", "AUD", "CAD"].map((code) => ({ code, href: `#${code}`, flag: "US", name: `통화 ${code}`, amount: "1,385원", signal: "cheap", signalText: "낮음" }));
const flowing = { parameters: { ...GLASS, layout: "fullscreen" }, globals: at(1280), render: () => <FixedTicker items={many} date="12.03" /> };

const one = (s: string) => document.querySelector<HTMLElement>(s)!;
const x = () => new DOMMatrix(getComputedStyle(one(".rt-track")).transform).m41;
const flow = () => one(".rt-track").getAnimations()[0];

export const Flow: Story = {
  name: "초당 30~55px 왼쪽으로 · 같은 줄 두 벌이 이어짐",
  ...flowing,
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
  ...flowing,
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
  ...flowing,
  beforeEach: () => reducedMedia(true),
  play: async () => {
    await expect(getComputedStyle(one(".rt-track")).animationName).toBe("none");
    const view = one(".rt-view");
    await expect(["auto", "scroll"]).toContain(getComputedStyle(view).overflowX);
    await expect(view.scrollWidth).toBeGreaterThan(view.clientWidth);
    await expect(view.scrollLeft).toBe(0);
  },
};
