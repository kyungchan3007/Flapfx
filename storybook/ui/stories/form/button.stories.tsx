import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@hav/ui/form/button";

const meta = { title: "범용/form/Button", component: Button } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Primary: Story = {
  name: "기본",
  render: () => <Button>계산하기</Button>,
};
export const Secondary: Story = {
  name: "보조",
  render: () => <Button variant="secondary">다시 보기</Button>,
};
export const Ghost: Story = {
  name: "글자만",
  render: () => <Button variant="ghost">더 보기</Button>,
};
export const Disabled: Story = {
  name: "빈 값 · 누를 수 없음",
  render: () => <Button disabled>계산하기</Button>,
};
