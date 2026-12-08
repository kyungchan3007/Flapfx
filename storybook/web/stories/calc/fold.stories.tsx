// 접은 폴드 270 폭 — 직구 제목과 요약 상자 사이 (작업 0511 · #666 12번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { byId, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { Calc } from "./calc";

const meta = {
  title: "운영/calc/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  render: () => <Calc />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);

export const TitleGap: Story = {
  name: "제목 아래끝 ~ 요약 상자 24 @design",
  play: async () => {
    await waitFor(() => expect(id("calc-summary")).toBeVisible());
    const title = document.getElementById("calc-title")!;
    await waitFor(() => expect(Math.abs(rect(id("calc-summary")).top - rect(title).bottom - 24)).toBeLessThanOrEqual(3));
  },
};

export const TitleGapWide: Story = {
  name: "1280 · 첫 면 아래 여백 그대로 @design",
  globals: at(1280),
  play: async () => {
    await waitFor(() => expect(document.getElementById("calc-title")).toBeVisible());
    await expect(getComputedStyle(document.getElementById("calc-title")!.closest("section")!).paddingBottom).toBe("196px");
  },
};
