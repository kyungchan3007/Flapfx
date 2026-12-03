import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextLink } from "@hav/ui/text/text-link";

const meta = { title: "범용/text/TextLink" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <TextLink href="#">자료 출처</TextLink>,
};
