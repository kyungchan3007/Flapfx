// 접은 폴드 270 폭 — 노선 카드 하루 예산 (작업 0511 · #666 11번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { byId, lines, rect, spill } from "../_play/page";
import { at } from "../_play/viewport";
import { Prices, onPrices } from "./page";

const meta = {
  title: "운영/prices/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  beforeEach: onPrices("/prices"),
  render: () => <Prices />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

export const DailyBudget: Story = {
  name: "하루 예산 · 라벨 위 금액 아래 · 금액은 카드 안 한 줄",
  play: async () => {
    await waitFor(() => expect(byId(document.body, "route-section")).toBeVisible());
    const amounts = () => [...document.querySelectorAll<HTMLElement>('[data-testid="route-row-budget"]')].filter((e) => e.checkVisibility());
    await waitFor(() => expect(amounts().length).toBeGreaterThan(0));
    for (const amount of amounts()) {
      amount.scrollIntoView({ block: "center" });
      const label = amount.previousElementSibling as HTMLElement;
      const card = amount.parentElement!.parentElement!;
      await expect(label).toHaveTextContent("하루 예산");
      await waitFor(() => expect(rect(amount).top).toBeGreaterThanOrEqual(rect(label).bottom - 1));
      await expect(lines(amount)).toBe(1);
      await expect(spill(card)).toEqual([]);
      await expect(rect(card).right).toBeLessThanOrEqual(window.innerWidth + 0.5);
    }
  },
};
// 지금까지는 319 이하만 두 줄이라 320 ~ 359 에서 라벨이 눌렸음 — 휴대폰 전체가 두 줄
export const DailyBudget320: Story = { ...DailyBudget, name: "320 · 하루 예산 두 줄", globals: at(320) };
export const DailyBudget375: Story = { ...DailyBudget, name: "375 · 하루 예산 두 줄", globals: at(375) };
