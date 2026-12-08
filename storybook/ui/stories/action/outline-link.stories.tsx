import type { Meta, StoryObj } from "@storybook/react-vite";
import { OutlineLink } from "@hav/ui/action/outline-link";

const meta = { title: "범용/action/OutlineLink" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <OutlineLink href="#">다른 나라 통화 보기</OutlineLink>,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default768: Story = { ...Default, name: "기본 · 768", globals: { viewport: { value: "w768", isRotated: false } } };
