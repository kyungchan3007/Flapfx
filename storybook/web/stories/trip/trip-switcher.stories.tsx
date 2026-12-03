import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { TripSwitcher } from "@/shared/trip/trip-switcher";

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
