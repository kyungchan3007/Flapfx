import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmptyState } from "@hav/ui/feedback/empty-state";

const meta = { title: "범용/feedback/EmptyState" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <EmptyState>아직 보여 줄 자료가 없습니다.</EmptyState>,
};
