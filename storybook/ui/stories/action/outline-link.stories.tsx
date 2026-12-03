import type { Meta, StoryObj } from "@storybook/react-vite";
import { OutlineLink } from "@hav/ui/action/outline-link";

const meta = { title: "범용/action/OutlineLink" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <OutlineLink href="#">다른 나라 통화 보기</OutlineLink>,
};
