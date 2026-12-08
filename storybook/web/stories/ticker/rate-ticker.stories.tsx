import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import type { TickerItem } from "@/shared/ticker/ticker";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import { SiteNav } from "@/shared/nav/site-nav";
import { RateTicker } from "@/shared/ticker/rate-ticker";
import { allowMotion } from "../_play/motion";
import { colorIn } from "../_play/color";
import { at, custom } from "../_play/viewport";

const meta = {
  title: "운영/ticker/RateTicker",
  // 쓰는 화면처럼 파란(어두운) 바탕 위에 — 글래스 칸 · 띠
  decorators: [
    (Story) => (
      <div data-surface="dark" className="bg-surface p-4 text-fg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta;
export default meta;

type Story = StoryObj;

const items: TickerItem[] = [
  { code: "JPY", href: "#jpy", flag: "JP", name: "일본 엔 100", amount: "912원", signal: "cheap", signalText: "낮음" },
  { code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" },
];

// 홈 hero 띠 모양: 높이 52(휴대폰 44) · 바닥 띠의 바탕(.18)이 아님 · 바닥 고정 아님
const heroShape = (height: number): Story["play"] => async ({ canvasElement }) => {
  const t = within(canvasElement).getByRole("region", { name: "오늘 환율" });
  await expect(t).toHaveAttribute("data-variant", "hero");
  await expect(Math.abs(t.getBoundingClientRect().height - height)).toBeLessThanOrEqual(1);
  await expect(getComputedStyle(t).position).not.toBe("fixed");
  await expect(getComputedStyle(t).backgroundColor).not.toBe(colorIn(t, "var(--hav-ticker-glass-bg)"));
};

export const Default: Story = {
  name: "기본",
  globals: at(1280),
  render: () => <RateTicker items={items} date="12.03" variant="hero" />,
  play: heroShape(52),
};
export const HeroPhone: Story = {
  name: "홈 hero · 휴대폰 높이",
  globals: at(390),
  render: () => <RateTicker items={items} date="12.03" variant="hero" />,
  play: heroShape(44),
};
export const Flowing: Story = {
  name: "흐르는 중 · 읽는 목록 하나 · 초점이면 멈춤",
  beforeEach: allowMotion,
  render: () => <RateTicker items={items} date="12.03" variant="hero" />,
  play: async ({ canvasElement }) => {
    const t = within(canvasElement).getByRole("region", { name: "오늘 환율" });
    await waitFor(() => expect(t).toHaveAttribute("data-run", "true"));
    const c = within(t);
    // 화면 읽기에는 목록 하나 · 복사본은 숨김 · 복사본 링크는 초점을 받지 않음
    await expect(c.getAllByRole("list")).toHaveLength(1);
    await expect(c.getAllByRole("listitem")).toHaveLength(items.length);
    await expect(c.getAllByRole("link")).toHaveLength(items.length);
    const copy = [...t.querySelectorAll('ul.rt-row[aria-hidden="true"] a')];
    await expect(copy).toHaveLength(items.length);
    await expect(copy.every((a) => a.getAttribute("tabindex") === "-1")).toBe(true);
    // 키보드 초점이 항목에 가면 흐름이 멈춤
    const track = t.querySelector(".rt-track")!;
    await expect(getComputedStyle(track).animationPlayState).toBe("running");
    c.getAllByRole("link")[0].focus();
    await waitFor(() => expect(getComputedStyle(track).animationPlayState).toBe("paused"));
  },
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <RateTicker items={[]} date={null} variant="hero" />,
};

// e2e rate-ticker 겹치는 순서 (작업 0508) — 낮은 화면이라 펼친 메뉴가 바닥 띠 자리까지 내려옴
export const MenuAbove: Story = {
  name: "휴대폰 · 펼친 메뉴가 바닥 띠 위",
  ...custom(412, 300),
  render: () => (
    <>
      <SiteNav page="currencies" />
      <FixedTicker items={items} date="12.03" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: /메뉴/ });
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-expanded", "true"));
    const ticker = canvasElement.querySelector('[data-testid="rate-ticker"]')!;
    const header = canvasElement.querySelector("header")!;
    const t = ticker.getBoundingClientRect();
    const covered = () => [...header.querySelectorAll("*")].reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
    await waitFor(() => expect(covered()).toBeGreaterThan(t.top + 2));
    const top = document.elementFromPoint(window.innerWidth / 2, t.top + 2);
    await expect(top?.closest("header")).toBe(header);
  },
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Flowing1280: Story = { ...Flowing, name: "흐르는 중 · 읽는 목록 하나 · 초점이면 멈춤 · 1280", globals: at(1280) };
