import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "@hav/ui/layout/card";

const meta = { title: "범용/layout/Card" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <Card title="환율">하루 한 번 받습니다.</Card>,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <Card />,
};
