import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlapRows } from "@hav/ui/data/flap-rows";

const meta = { title: "범용/data/FlapRows" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <FlapRows cols={6} label="인천 출발 도쿄" rows={["인천", "도쿄"]} still />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FlapRows cols={6} label="자료 없음" rows={["", ""]} still />,
};
