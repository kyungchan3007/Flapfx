import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { TripSwitcher } from "@/shared/trip/trip-switcher";
import { at } from "../_play/viewport";

const meta = { title: "운영/trip/TripSwitcher" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <TripSwitcher />,
};
export const NoResult: Story = {
  name: "빈 값 · 검색 결과 없음",
  render: () => <TripSwitcher />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("combobox", { name: "여행지 검색" }), "없는곳");
    await expect(c.getByRole("status")).toBeVisible();
  },
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const NoResult1280: Story = { ...NoResult, name: "빈 값 · 검색 결과 없음 · 1280", globals: at(1280) };
