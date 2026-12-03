import type { Meta, StoryObj } from "@storybook/react-vite";
import { SlideIn } from "@hav/ui/motion/slide-in";

const meta = { title: "범용/motion/SlideIn" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <SlideIn from="up"><p>미끄러져 들어오는 글</p></SlideIn>,
};
