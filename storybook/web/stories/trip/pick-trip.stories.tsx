import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PickTrip } from "@/shared/trip/pick-trip";

const meta = { title: "운영/trip/PickTrip" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <PickTrip label="내 여행지 고르기" />,
};
export const Open: Story = {
  name: "열림",
  render: () => <PickTrip label="내 여행지 고르기" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "내 여행지 고르기" }));
    await expect(c.getByRole("dialog", { name: "어디로 떠나세요?" })).toBeVisible();
    await userEvent.type(c.getByRole("combobox", { name: "여행지 검색" }), "없는곳");
    await expect(c.getByRole("status")).toBeVisible();
  },
};
