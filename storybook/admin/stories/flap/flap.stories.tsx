import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flap } from "../../../../apps/admin/src/shared/ui/flap/flap";

const meta = { title: "어드민/flap/Flap" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <Flap text="1 284" />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <Flap text="-" />,
};
