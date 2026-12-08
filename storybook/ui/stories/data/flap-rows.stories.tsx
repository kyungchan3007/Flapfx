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

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default768: Story = { ...Default, name: "기본 · 768", globals: { viewport: { value: "w768", isRotated: false } } };
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
