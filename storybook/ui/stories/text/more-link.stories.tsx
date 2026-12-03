import type { Meta, StoryObj } from "@storybook/react-vite";
import { MORE_LINK } from "@hav/ui/text/more-link";

const meta = { title: "범용/text/MoreLink" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <a href="#" className={MORE_LINK}>더 보기 ›</a>,
};
