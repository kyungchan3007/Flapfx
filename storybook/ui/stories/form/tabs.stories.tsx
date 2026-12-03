import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Tabs } from "@hav/ui/form/tabs";

const meta = { title: "범용/form/Tabs" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <Tabs items={[{ value: "m", label: "1개월", content: "지난 1개월" }, { value: "y", label: "1년", content: "지난 1년" }]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: "1년" }));
    await expect(c.getByText("지난 1년")).toBeVisible();
  },
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <Tabs items={[]} />,
};
