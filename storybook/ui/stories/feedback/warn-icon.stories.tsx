import type { Meta, StoryObj } from "@storybook/react-vite";
import { WarnIcon } from "@hav/ui/feedback/warn-icon";

const meta = { title: "범용/feedback/WarnIcon" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <p className="text-expensive"><WarnIcon /> 자료를 받지 못했습니다</p>,
};
