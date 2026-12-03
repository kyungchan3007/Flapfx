import type { Meta, StoryObj } from "@storybook/react-vite";
import { FadeUpGroup } from "@hav/ui/motion/fade-up";

const meta = { title: "범용/motion/FadeUpGroup" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <FadeUpGroup><p>첫째 줄</p><p>둘째 줄</p></FadeUpGroup>,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FadeUpGroup>{null}</FadeUpGroup>,
};
