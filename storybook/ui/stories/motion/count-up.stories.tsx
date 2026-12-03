import type { Meta, StoryObj } from "@storybook/react-vite";
import { CountUp } from "@hav/ui/motion/count-up";

const meta = { title: "범용/motion/CountUp" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <CountUp value={912} suffix="원" />,
};
export const Empty: Story = {
  name: "빈 값 · 0",
  render: () => <CountUp value={0} suffix="원" />,
};
