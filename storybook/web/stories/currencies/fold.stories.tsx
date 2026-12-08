// 접은 폴드 270 폭 — 통화 둘러보기 표 · 다른 나라 통화 목록의 이름 (작업 0511 · #666 4번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { rect, spill } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = {
  title: "운영/currencies/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  beforeEach: onPath("/currencies"),
  render: () => <CurrencyPage code="USD" list />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

/** 이름이 줄임표로 잘리지 않고 · 줄 안에 있음 */
const whole = async (rows: HTMLElement[]) => {
  await expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    const name = row.querySelector<HTMLElement>('[data-testid="currency-name"]')!;
    await expect(name.scrollWidth, name.textContent!).toBeLessThanOrEqual(name.clientWidth + 1);
    await expect(spill(row)).toEqual([]);
  }
};
const shown = (testid: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`)].filter((e) => e.checkVisibility());

export const Table: Story = {
  name: "둘러보기 표 · 이름 안 잘림",
  play: async () => {
    await waitFor(() => expect(shown("currency-row").length).toBeGreaterThan(0));
    await whole(shown("currency-row"));
  },
};

export const TablePhone: Story = {
  name: "390 · 이름과 환율은 같은 줄 그대로",
  globals: at(390),
  play: async () => {
    await waitFor(() => expect(shown("currency-row").length).toBeGreaterThan(0));
    for (const row of shown("currency-row")) {
      const [name, rate] = ["currency-name", "currency-rate"].map((n) => rect(row.querySelector(`[data-testid="${n}"]`)!));
      await expect(Math.abs(name.top + name.height / 2 - (rate.top + rate.height / 2))).toBeLessThanOrEqual(4);
    }
  },
};

export const Side: Story = {
  name: "다른 나라 통화 목록 · 이름 안 잘림",
  beforeEach: onPath("/currencies/USD"),
  render: () => <CurrencyPage code="USD" />,
  play: async () => {
    await waitFor(() => expect(shown("currency-more").length).toBeGreaterThan(0));
    const button = shown("currency-more")[0];
    button.scrollIntoView({ block: "center" });
    await userEvent.click(button);
    await waitFor(() => expect(shown("currency-side-row").length).toBeGreaterThan(0));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeVisible());
    await whole(shown("currency-side-row"));
  },
};

// 경계 폭 — 359 이하만 두 줄이라 360 은 한 줄 배치에서도 이름이 온전해야 함
export const Table320: Story = { ...Table, name: "320 · 둘러보기 표 · 이름 안 잘림", globals: at(320) };
export const Table360: Story = { ...Table, name: "360 · 둘러보기 표 · 이름 안 잘림", ...custom(360) };
export const Side320: Story = { ...Side, name: "320 · 다른 나라 통화 목록 · 이름 안 잘림", globals: at(320) };
export const Side360: Story = { ...Side, name: "360 · 다른 나라 통화 목록 · 이름 안 잘림", ...custom(360) };
export const TableWide: Story = { ...TablePhone, name: "1280 · 이름과 환율은 같은 줄 그대로", globals: at(1280) };
