import type { Meta, StoryObj } from "@storybook/react-vite";
import { FreshnessNote } from "@/shared/rate/freshness-note";

const meta = { title: "운영/rate/FreshnessNote" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Late: Story = {
  name: "오류 · 늦은 자료",
  render: () => <FreshnessNote date="2026-01-02" />,
};
