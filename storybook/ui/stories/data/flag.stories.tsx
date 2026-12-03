import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flag } from "@hav/ui/data/flag";

const meta = { title: "범용/data/Flag" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <Flag country="JP" label="일본" />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <Flag country={null} label="나라 없음" />,
};
