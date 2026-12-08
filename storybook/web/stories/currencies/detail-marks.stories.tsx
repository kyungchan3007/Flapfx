// 통화 화면의 낱개 확인 — e2e motion-light · rate-decimals · currency-table · flags · focus-ring 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { byId, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = {
  title: "운영/currencies/표시 확인",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPath("/currencies/USD"),
  render: () => <CurrencyPage code="USD" />,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const ready = () => waitFor(() => expect(id("currency-detail")).toBeVisible());
const num = (s: string | null | undefined) => Number((s ?? "").replace(/[^\d.]/g, ""));
const current = (root: Element) => [...root.querySelectorAll('a[aria-current="page"]')].map((a) => a.getAttribute("href"));

export const RangeStill: Story = {
  name: "움직임 줄이기 — 범위 카드 비행기는 바로 최종 자리 · 전환 없음",
  play: async () => {
    await ready();
    const plane = id("route-plane");
    plane.scrollIntoView();
    await waitFor(
      () => {
        const track = rect(plane.parentElement!);
        const r = rect(plane);
        return expect(Math.abs((r.left + r.width / 2 - track.left) / track.width - Number(plane.dataset.position))).toBeLessThanOrEqual(0.01);
      },
      { timeout: 500 },
    );
    for (const d of getComputedStyle(plane).transitionDuration.split(",")) await expect(parseFloat(d)).toBeLessThanOrEqual(0.001);
    window.scrollTo(0, 0);
  },
};

export const SameValue: Story = {
  name: "큰 환율 숫자 = 1년 그래프 끝 말풍선 값",
  play: async () => {
    await ready();
    const big = id("big-rate").querySelector<HTMLElement>('[data-testid="count-up"]')!;
    const end = await waitFor(() => id("chart-end-value"));
    await expect(num(end.getAttribute("data-final"))).toBeCloseTo(num(big.dataset.final), 1);
  },
};

export const ListCurrent: Story = {
  name: "통화 표 — 지금 통화 줄 하나만 표시 · 줄은 그 통화 상세 링크",
  beforeEach: onPath("/currencies"),
  render: () => <CurrencyPage code="USD" list />,
  play: async () => {
    const table = await waitFor(() => id("currency-list"));
    await expect(current(table)).toEqual(["/currencies/USD"]);
    await expect(table.querySelector('a[href="/currencies/JPY"]')).not.toBeNull();
  },
};
export const DetailCurrent: Story = {
  name: "통화 상세 — 표는 없고 사이드 목록에서 지금 통화 표시 · 제목 옆 svg 국기",
  beforeEach: onPath("/currencies/JPY"),
  render: () => <CurrencyPage code="JPY" />,
  play: async () => {
    await ready();
    await expect(document.querySelector('[data-testid="currency-list"]')).toBeNull();
    await expect(current(id("currency-side-list"))).toEqual(["/currencies/JPY"]);
    const flag = id("currency-kicker").querySelector("svg")!;
    await expect(flag).toBeVisible();
    await expect(flag.querySelector("title")?.textContent).toContain("국기");
    await expect(id("currency-detail").textContent).not.toMatch(/\p{Regional_Indicator}/u);
  },
};
export const EuroFlag: Story = {
  name: "유로 상세 — 제목 옆 EU 국기 svg",
  beforeEach: onPath("/currencies/EUR"),
  render: () => <CurrencyPage code="EUR" />,
  play: async () => {
    await ready();
    const flag = id("currency-kicker").querySelector("svg")!;
    await expect(flag).toBeVisible();
    await expect(flag.querySelector("title")?.textContent ?? flag.getAttribute("aria-label")).toMatch(/유로|EU|유럽/);
  },
};

export const MouseNoRing: Story = {
  name: "마우스로 누르면 초점 고리가 없음",
  play: async () => {
    await ready();
    const button = await waitFor(() => id("year-flow").querySelector<HTMLElement>("button[aria-pressed]")!);
    button.scrollIntoView({ block: "center" });
    // 실제 마우스로 눌러야 :focus-visible 판정이 됨
    const { userEvent } = await import("vitest/browser");
    await userEvent.click(button);
    await expect(button.matches(":focus-visible")).toBe(false);
    const s = getComputedStyle(button);
    await expect(s.outlineStyle === "none" || parseFloat(s.outlineWidth) === 0).toBe(true);
    window.scrollTo(0, 0);
  },
};
