import type { Meta, StoryObj } from "@storybook/react-vite";
import { RollingNumber } from "@hav/ui/motion/rolling-number";

const meta = { title: "범용/motion/RollingNumber" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <RollingNumber value={1385} suffix="원" className="text-2xl font-bold" />,
};
export const Empty: Story = {
  name: "빈 값 · 0",
  render: () => <RollingNumber value={0} suffix="원" />,
};
